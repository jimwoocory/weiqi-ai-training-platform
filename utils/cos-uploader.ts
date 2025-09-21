// 腾讯云 COS 图片上传工具
import requestAPI from './request'

export interface COSUploadOptions {
  quality?: number        // 图片质量 0-100
  maxWidth?: number      // 最大宽度
  maxHeight?: number     // 最大高度
  format?: 'jpg' | 'png' | 'webp'  // 输出格式
}

export interface COSUploadResult {
  success: boolean
  url?: string           // COS 图片 URL
  key?: string          // COS 对象键
  size?: number         // 文件大小
  error?: string
}

export class COSUploader {
  private static readonly COS_DOMAIN = 'https://zengfei001-1308520983.cos.ap-guangzhou.myqcloud.com'
  private static readonly PROXY_API = '/api/cos/upload'  // 代理服务器 API

  /**
   * 上传图片到 COS
   */
  static async uploadImage(
    imagePath: string,
    options: COSUploadOptions = {}
  ): Promise<COSUploadResult> {
    try {
      console.log('开始上传图片到 COS:', imagePath)

      // 默认配置
      const config = {
        quality: 85,
        maxWidth: 1920,
        maxHeight: 1920,
        format: 'jpg' as const,
        ...options
      }

      // 压缩图片
      const compressedPath = await this.compressImage(imagePath, config)

      // 转换为 base64
      const base64Data = await this.imageToBase64(compressedPath)

      // 生成文件名
      const fileName = this.generateFileName(config.format)

      // 调用代理服务器上传
      const uploadResult = await this.uploadToProxy({
        fileName,
        imageData: base64Data,
        contentType: `image/${config.format}`
      })

      if (uploadResult.success) {
        console.log('图片上传成功:', uploadResult.url)
        return uploadResult
      } else {
        throw new Error(uploadResult.error || '上传失败')
      }

    } catch (error) {
      console.error('COS 上传失败:', error)
      return {
        success: false,
        error: error.message || '上传异常'
      }
    }
  }

  /**
   * 压缩图片
   */
  private static async compressImage(
    imagePath: string,
    config: Required<COSUploadOptions>
  ): Promise<string> {
    return new Promise((resolve, reject) => {
      wx.compressImage({
        src: imagePath,
        quality: config.quality,
        success: (res) => {
          resolve(res.tempFilePath)
        },
        fail: (error) => {
          console.warn('图片压缩失败，使用原图:', error)
          resolve(imagePath) // 压缩失败时使用原图
        }
      })
    })
  }

  /**
   * 图片转 base64
   */
  private static async imageToBase64(imagePath: string): Promise<string> {
    return new Promise((resolve, reject) => {
      wx.getFileSystemManager().readFile({
        filePath: imagePath,
        encoding: 'base64',
        success: (res) => {
          resolve(res.data as string)
        },
        fail: (error) => {
          reject(new Error(`读取文件失败: ${error.errMsg}`))
        }
      })
    })
  }

  /**
   * 生成文件名
   */
  private static generateFileName(format: string): string {
    const timestamp = Date.now()
    const random = Math.random().toString(36).substring(2, 8)
    return `go-images/${timestamp}_${random}.${format}`
  }

  /**
   * 通过代理服务器上传
   */
  private static async uploadToProxy(data: {
    fileName: string
    imageData: string
    contentType: string
  }): Promise<COSUploadResult> {
    try {
      const response = await requestAPI.post<any>(
        this.PROXY_API,
        {
          fileName: data.fileName,
          imageData: data.imageData,
          contentType: data.contentType,
          bucket: 'zengfei001-1308520983',
          region: 'ap-guangzhou'
        },
        { timeout: 30000 }
      )

      if (response.data.success) {
        return {
          success: true,
          url: `${this.COS_DOMAIN}/${data.fileName}`,
          key: data.fileName,
          size: Math.round(data.imageData.length * 0.75) // base64 大小估算
        }
      } else {
        throw new Error(response.data.error || '代理服务器上传失败')
      }

    } catch (error) {
      throw new Error(`代理上传失败: ${error.message}`)
    }
  }

  /**
   * 批量上传图片
   */
  static async uploadMultipleImages(
    imagePaths: string[],
    options: COSUploadOptions = {}
  ): Promise<COSUploadResult[]> {
    const uploadPromises = imagePaths.map(path =>
      this.uploadImage(path, options)
    )

    return Promise.all(uploadPromises)
  }

  /**
   * 删除 COS 图片
   */
  static async deleteImage(key: string): Promise<boolean> {
    try {
      const response = await requestAPI.post<any>(
        '/api/cos/delete',
        {
          key,
          bucket: 'zengfei001-1308520983',
          region: 'ap-guangzhou'
        }
      )

      return response.data.success
    } catch (error) {
      console.error('删除 COS 图片失败:', error)
      return false
    }
  }

  /**
   * 获取图片信息
   */
  static async getImageInfo(url: string): Promise<{
    width: number
    height: number
    size: number
    format: string
  } | null> {
    try {
      return new Promise((resolve) => {
        wx.getImageInfo({
          src: url,
          success: (res) => {
            resolve({
              width: res.width,
              height: res.height,
              size: 0, // 微信小程序无法直接获取文件大小
              format: res.type || 'unknown'
            })
          },
          fail: () => {
            resolve(null)
          }
        })
      })
    } catch (error) {
      return null
    }
  }

  /**
   * 生成缩略图 URL
   */
  static generateThumbnailUrl(
    originalUrl: string,
    width: number = 300,
    height: number = 300
  ): string {
    if (!originalUrl.includes(this.COS_DOMAIN)) {
      return originalUrl
    }

    // 使用腾讯云 COS 图片处理参数
    return `${originalUrl}?imageMogr2/thumbnail/${width}x${height}/quality/80/format/jpg`
  }

  /**
   * 生成水印 URL
   */
  static generateWatermarkUrl(
    originalUrl: string,
    watermarkText: string = '棋迹成长中心'
  ): string {
    if (!originalUrl.includes(this.COS_DOMAIN)) {
      return originalUrl
    }

    // 使用腾讯云 COS 文字水印
    const encodedText = encodeURIComponent(watermarkText)
    return `${originalUrl}?watermark/2/text/${encodedText}/font/SGVsdmV0aWNh/fontsize/20/fill/IzAwMDAwMA==/dissolve/50/gravity/southeast/dx/10/dy/10`
  }
}
