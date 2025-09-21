import request from './request'
import {
  UserInfo,
  UserRole,
  Evaluation,
  LevelAssessment,
  BoardState,
  AIAnalysis,
  PaginationParams,
  PaginationResult,
  ApiResponse
} from '../types/index'

// 用户相关API
export const userAPI = {
  // 微信登录
  async wechatLogin(code: string, userInfo: WechatMiniprogram.UserInfo, role: UserRole) {
    return request.post<{ user: UserInfo; token: string }>('/auth/wechat-login', {
      code,
      userInfo,
      role
    })
  },

  // 游客登录
  async guestLogin() {
    return request.post<{ user: UserInfo; token: string }>('/auth/guest-login')
  },

  // 获取用户信息
  async getUserInfo(userId?: string) {
    const url = userId ? `/users/${userId}` : '/users/me'
    return request.get<UserInfo>(url)
  },

  // 更新用户信息
  async updateUserInfo(updates: Partial<UserInfo>) {
    return request.put<UserInfo>('/users/me', updates)
  },

  // 更新用户头像
  async updateAvatar(filePath: string) {
    return request.upload<{ avatarUrl: string }>('/users/avatar', filePath, 'avatar')
  },

  // 获取用户统计
  async getUserStats(userId?: string) {
    const url = userId ? `/users/${userId}/stats` : '/users/me/stats'
    return request.get<{
      totalEvaluations: number
      averageScore: number
      currentLevel: number
      totalExp: number
      rank: number
    }>(url)
  },

  // 登出
  async logout() {
    return request.post('/auth/logout')
  }
}

// 评测相关API
export const evaluationAPI = {
  // 创建评测
  async createEvaluation(data: {
    type: 'photo' | 'manual'
    boardState: BoardState
    imageUrl?: string
  }) {
    return request.post<Evaluation>('/evaluations', data)
  },

  // 获取评测详情
  async getEvaluation(id: string) {
    return request.get<Evaluation>(`/evaluations/${id}`)
  },

  // 获取评测列表
  async getEvaluations(params: PaginationParams & {
    type?: 'photo' | 'manual' | 'assessment'
    startDate?: string
    endDate?: string
  }) {
    return request.get<PaginationResult<Evaluation>>('/evaluations', params)
  },

  // 删除评测
  async deleteEvaluation(id: string) {
    return request.delete(`/evaluations/${id}`)
  },

  // 分享评测
  async shareEvaluation(id: string, platform: 'wechat' | 'moments') {
    return request.post<{ shareUrl: string; qrCode: string }>(`/evaluations/${id}/share`, {
      platform
    })
  },

  // 获取评测统计
  async getEvaluationStats(timeRange: '7d' | '30d' | '90d' | '1y') {
    return request.get<{
      totalCount: number
      averageScore: number
      scoreDistribution: Array<{ score: number; count: number }>
      progressTrend: Array<{ date: string; score: number }>
    }>('/evaluations/stats', { timeRange })
  }
}

// AI分析相关API
export const aiAPI = {
  // 图像识别
  async recognizeBoard(imageUrl: string) {
    return request.post<{
      boardState: BoardState
      confidence: number
      suggestions: string[]
    }>('/ai/recognize', { imageUrl })
  },

  // 局面分析
  async analyzePosition(boardState: BoardState) {
    return request.post<AIAnalysis>('/ai/analyze', { boardState })
  },

  // 获取最佳落子
  async getBestMoves(boardState: BoardState, count: number = 5) {
    return request.post<{
      moves: Array<{
        position: { x: number; y: number }
        score: number
        winRate: number
        reason: string
      }>
    }>('/ai/best-moves', { boardState, count })
  },

  // 评估局面
  async evaluatePosition(boardState: BoardState) {
    return request.post<{
      score: number
      winRate: { black: number; white: number }
      territory: { black: number; white: number }
      influence: Array<Array<number>>
    }>('/ai/evaluate', { boardState })
  },

  // 生成分析报告
  async generateReport(evaluationId: string) {
    return request.post<{
      reportUrl: string
      summary: string
      keyPoints: string[]
      improvements: string[]
    }>(`/ai/report/${evaluationId}`)
  }
}

// 水平评测相关API
export const assessmentAPI = {
  // 开始评测
  async startAssessment(type: 'quick' | 'comprehensive' = 'quick') {
    return request.post<{
      assessmentId: string
      questions: Array<{
        id: string
        boardState: BoardState
        question: string
        options: string[]
        timeLimit: number
      }>
    }>('/assessments/start', { type })
  },

  // 提交答案
  async submitAnswer(assessmentId: string, questionId: string, answer: number, timeSpent: number) {
    return request.post(`/assessments/${assessmentId}/answers`, {
      questionId,
      answer,
      timeSpent
    })
  },

  // 完成评测
  async completeAssessment(assessmentId: string) {
    return request.post<{
      result: {
        score: number
        level: number
        accuracy: number
        strengths: string[]
        weaknesses: string[]
        recommendations: string[]
      }
    }>(`/assessments/${assessmentId}/complete`)
  },

  // 获取评测历史
  async getAssessmentHistory(params: PaginationParams) {
    return request.get<PaginationResult<LevelAssessment>>('/assessments/history', params)
  },

  // 获取评测详情
  async getAssessmentDetail(id: string) {
    return request.get<LevelAssessment>(`/assessments/${id}`)
  }
}

// 文件上传相关API
export const uploadAPI = {
  // 上传图片
  async uploadImage(filePath: string, type: 'avatar' | 'board' | 'other' = 'other') {
    return request.upload<{
      url: string
      thumbnailUrl?: string
      size: number
      format: string
    }>('/upload/image', filePath, 'image', { type })
  },

  // 获取上传凭证
  async getUploadToken(type: 'image' | 'video' | 'document') {
    return request.get<{
      token: string
      uploadUrl: string
      expireTime: number
    }>('/upload/token', { type })
  }
}

// 系统相关API
export const systemAPI = {
  // 获取系统配置
  async getConfig() {
    return request.get<{
      version: string
      features: string[]
      maintenance: boolean
      announcement?: string
    }>('/system/config')
  },

  // 检查更新
  async checkUpdate(currentVersion: string) {
    return request.get<{
      hasUpdate: boolean
      latestVersion?: string
      updateUrl?: string
      forceUpdate?: boolean
      updateLog?: string[]
    }>('/system/update', { version: currentVersion })
  },

  // 反馈问题
  async submitFeedback(data: {
    type: 'bug' | 'suggestion' | 'other'
    title: string
    content: string
    images?: string[]
    contact?: string
  }) {
    return request.post('/system/feedback', data)
  },

  // 获取帮助文档
  async getHelp(category?: string) {
    return request.get<Array<{
      id: string
      title: string
      content: string
      category: string
      order: number
    }>>('/system/help', { category })
  }
}

// 社交相关API
export const socialAPI = {
  // 搜索用户
  async searchUsers(keyword: string, page: number = 1) {
    return request.get<PaginationResult<UserInfo>>('/social/search', {
      keyword,
      page,
      pageSize: 20
    })
  },

  // 关注用户
  async followUser(userId: string) {
    return request.post(`/social/follow/${userId}`)
  },

  // 取消关注
  async unfollowUser(userId: string) {
    return request.delete(`/social/follow/${userId}`)
  },

  // 获取关注列表
  async getFollowing(userId?: string, page: number = 1) {
    const url = userId ? `/social/users/${userId}/following` : '/social/me/following'
    return request.get<PaginationResult<UserInfo>>(url, { page, pageSize: 20 })
  },

  // 获取粉丝列表
  async getFollowers(userId?: string, page: number = 1) {
    const url = userId ? `/social/users/${userId}/followers` : '/social/me/followers'
    return request.get<PaginationResult<UserInfo>>(url, { page, pageSize: 20 })
  },

  // 获取排行榜
  async getLeaderboard(type: 'level' | 'score' | 'activity', timeRange: '7d' | '30d' | 'all' = 'all') {
    return request.get<Array<{
      rank: number
      user: UserInfo
      value: number
      change?: number
    }>>('/social/leaderboard', { type, timeRange })
  }
}

// 导出所有API
export default {
  user: userAPI,
  evaluation: evaluationAPI,
  ai: aiAPI,
  assessment: assessmentAPI,
  upload: uploadAPI,
  system: systemAPI,
  social: socialAPI
}
