// 权限管理工具类

export class PermissionManager {
  /**
   * 检查相机权限
   */
  static async checkCameraPermission(): Promise<boolean> {
    return new Promise((resolve) => {
      wx.getSetting({
        success: (res) => {
          const cameraAuth = res.authSetting['scope.camera']
          resolve(cameraAuth === true)
        },
        fail: () => {
          resolve(false)
        }
      })
    })
  }

  /**
   * 请求相机权限
   */
  static async requestCameraPermission(): Promise<boolean> {
    return new Promise((resolve) => {
      wx.authorize({
        scope: 'scope.camera',
        success: () => {
          resolve(true)
        },
        fail: () => {
          resolve(false)
        }
      })
    })
  }

  /**
   * 检查相册权限
   */
  static async checkAlbumPermission(): Promise<boolean> {
    return new Promise((resolve) => {
      wx.getSetting({
        success: (res) => {
          const albumAuth = res.authSetting['scope.writePhotosAlbum']
          resolve(albumAuth === true)
        },
        fail: () => {
          resolve(false)
        }
      })
    })
  }

  /**
   * 请求相册权限
   */
  static async requestAlbumPermission(): Promise<boolean> {
    return new Promise((resolve) => {
      wx.authorize({
        scope: 'scope.writePhotosAlbum',
        success: () => {
          resolve(true)
        },
        fail: () => {
          resolve(false)
        }
      })
    })
  }

  /**
   * 显示权限设置引导
   */
  static showPermissionGuide(permissionType: 'camera' | 'album'): Promise<boolean> {
    const messages = {
      camera: {
        title: '需要相机权限',
        content: '为了拍摄棋盘照片进行分析，需要您授权使用相机功能。请在设置中开启相机权限。'
      },
      album: {
        title: '需要相册权限',
        content: '为了保存分析结果图片，需要您授权访问相册。请在设置中开启相册权限。'
      }
    }

    const message = messages[permissionType]

    return new Promise((resolve) => {
      wx.showModal({
        title: message.title,
        content: message.content,
        confirmText: '去设置',
        cancelText: '取消',
        success: (res) => {
          if (res.confirm) {
            wx.openSetting({
              success: (settingRes) => {
                const authKey = permissionType === 'camera' ? 'scope.camera' : 'scope.writePhotosAlbum'
                const granted = settingRes.authSetting[authKey] === true
                resolve(granted)
              },
              fail: () => {
                resolve(false)
              }
            })
          } else {
            resolve(false)
          }
        },
        fail: () => {
          resolve(false)
        }
      })
    })
  }

  /**
   * 检查并请求权限
   */
  static async ensurePermission(permissionType: 'camera' | 'album'): Promise<boolean> {
    // 首先检查是否已有权限
    const hasPermission = permissionType === 'camera'
      ? await this.checkCameraPermission()
      : await this.checkAlbumPermission()

    if (hasPermission) {
      return true
    }

    // 尝试请求权限
    const granted = permissionType === 'camera'
      ? await this.requestCameraPermission()
      : await this.requestAlbumPermission()

    if (granted) {
      return true
    }

    // 如果请求失败，显示设置引导
    return await this.showPermissionGuide(permissionType)
  }

  /**
   * 获取所有权限状态
   */
  static async getAllPermissionStatus(): Promise<{
    camera: boolean
    album: boolean
    location?: boolean
    microphone?: boolean
  }> {
    return new Promise((resolve) => {
      wx.getSetting({
        success: (res) => {
          const authSetting = res.authSetting
          resolve({
            camera: authSetting['scope.camera'] === true,
            album: authSetting['scope.writePhotosAlbum'] === true,
            location: authSetting['scope.userLocation'] === true,
            microphone: authSetting['scope.record'] === true
          })
        },
        fail: () => {
          resolve({
            camera: false,
            album: false,
            location: false,
            microphone: false
          })
        }
      })
    })
  }

  /**
   * 检查系统相机是否可用
   */
  static async isCameraAvailable(): Promise<boolean> {
    try {
      const systemInfo = wx.getSystemInfoSync()
      return systemInfo.cameraAuthorized !== false
    } catch (error) {
      console.error('检查相机可用性失败:', error)
      return false
    }
  }

  /**
   * 检查网络权限
   */
  static async checkNetworkStatus(): Promise<'wifi' | '2g' | '3g' | '4g' | '5g' | 'unknown' | 'none'> {
    return new Promise((resolve) => {
      wx.getNetworkType({
        success: (res) => {
          resolve(res.networkType as any)
        },
        fail: () => {
          resolve('unknown')
        }
      })
    })
  }

  /**
   * 监听网络状态变化
   */
  static onNetworkStatusChange(callback: (isConnected: boolean, networkType: string) => void): void {
    wx.onNetworkStatusChange((res) => {
      callback(res.isConnected, res.networkType)
    })
  }
}
