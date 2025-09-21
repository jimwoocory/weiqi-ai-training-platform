// 微信小程序全局类型定义

declare const wx: WechatMiniprogram.Wx

declare namespace WechatMiniprogram {
  interface Wx {
    // 网络请求
    request(option: RequestOption): RequestTask

    // 文件上传下载
    uploadFile(option: UploadFileOption): UploadTask
    downloadFile(option: DownloadFileOption): DownloadTask

    // 图片处理
    chooseImage(option: ChooseImageOption): void
    chooseMedia(option: ChooseMediaOption): Promise<ChooseMediaResult>
    compressImage(option: CompressImageOption): void
    getImageInfo(option: GetImageInfoOption): void
    previewImage(option: PreviewImageOption): void

    // 存储
    setStorageSync(key: string, data: any): void
    getStorageSync(key: string): any
    removeStorageSync(key: string): void
    clearStorageSync(): void

    // 界面交互
    showToast(option: ShowToastOption): void
    showModal(option: ShowModalOption): void
    showLoading(option: ShowLoadingOption): void
    hideLoading(): void
    showActionSheet(option: ShowActionSheetOption): void
    stopPullDownRefresh(): void

    // 导航
    navigateTo(option: NavigateToOption): void
    redirectTo(option: RedirectToOption): void
    reLaunch(option: ReLaunchOption): void
    switchTab(option: SwitchTabOption): void
    navigateBack(option?: NavigateBackOption): void

    // 系统信息
    getSystemInfo(option: GetSystemInfoOption): void
    getSystemInfoSync(): SystemInfo

    // 网络状态
    getNetworkType(option: GetNetworkTypeOption): void
    onNetworkStatusChange(callback: (result: OnNetworkStatusChangeCallbackResult) => void): void

    // 登录
    login(option: LoginOption): void
    getUserInfo(option: GetUserInfoOption): void

    // 权限
    getSetting(option: GetSettingOption): void
    authorize(option: AuthorizeOption): void
    openSetting(option?: OpenSettingOption): void

    // 更新
    getUpdateManager(): UpdateManager

    // 导航栏
    setNavigationBarTitle(option: SetNavigationBarTitleOption): void
    showShareMenu(option?: ShowShareMenuOption): void

    // Canvas相关
    createCanvasContext(canvasId: string, component?: any): CanvasContext
    canvasToTempFilePath(option: CanvasToTempFilePathOption): void

    // 剪贴板
    setClipboardData(option: SetClipboardDataOption): void
    getClipboardData(option: GetClipboardDataOption): void

    // 文件系统
    getFileSystemManager(): FileSystemManager

    // 账户信息
    getAccountInfoSync(): AccountInfo

    // 其他常用API
    canIUse(schema: string): boolean
  }

  // 请求相关类型
  interface RequestOption {
    url: string
    data?: any
    header?: Record<string, string>
    method?: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'OPTIONS' | 'HEAD' | 'TRACE' | 'CONNECT'
    timeout?: number
    success?: (result: RequestSuccessCallbackResult) => void
    fail?: (result: GeneralCallbackResult) => void
    complete?: (result: GeneralCallbackResult) => void
  }

  interface RequestSuccessCallbackResult {
    data: any
    statusCode: number
    header: Record<string, string>
  }

  interface RequestTask {
    abort(): void
  }

  // 上传下载相关类型
  interface UploadFileOption {
    url: string
    filePath: string
    name: string
    header?: Record<string, string>
    formData?: Record<string, any>
    success?: (result: UploadFileSuccessCallbackResult) => void
    fail?: (result: GeneralCallbackResult) => void
    complete?: (result: GeneralCallbackResult) => void
  }

  interface UploadFileSuccessCallbackResult {
    data: string
    statusCode: number
  }

  interface UploadTask {
    abort(): void
  }

  interface DownloadFileOption {
    url: string
    header?: Record<string, string>
    filePath?: string
    success?: (result: DownloadFileSuccessCallbackResult) => void
    fail?: (result: GeneralCallbackResult) => void
    complete?: (result: GeneralCallbackResult) => void
  }

  interface DownloadFileSuccessCallbackResult {
    tempFilePath: string
    statusCode: number
  }

  interface DownloadTask {
    abort(): void
  }

  // 图片相关类型
  interface ChooseImageOption {
    count?: number
    sizeType?: ('original' | 'compressed')[]
    sourceType?: ('album' | 'camera')[]
    success?: (result: ChooseImageSuccessCallbackResult) => void
    fail?: (result: GeneralCallbackResult) => void
    complete?: (result: GeneralCallbackResult) => void
  }

  interface ChooseImageSuccessCallbackResult {
    tempFilePaths: string[]
    tempFiles: ImageFile[]
  }

  interface ImageFile {
    path: string
    size: number
  }

  interface CompressImageOption {
    src: string
    quality?: number
    success?: (result: CompressImageSuccessCallbackResult) => void
    fail?: (result: GeneralCallbackResult) => void
    complete?: (result: GeneralCallbackResult) => void
  }

  interface CompressImageSuccessCallbackResult {
    tempFilePath: string
  }

  interface GetImageInfoOption {
    src: string
    success?: (result: GetImageInfoSuccessCallbackResult) => void
    fail?: (result: GeneralCallbackResult) => void
    complete?: (result: GeneralCallbackResult) => void
  }

  interface GetImageInfoSuccessCallbackResult {
    width: number
    height: number
    path: string
    orientation: string
    type: string
  }

  // 界面交互相关类型
  interface ShowToastOption {
    title: string
    icon?: 'success' | 'error' | 'loading' | 'none'
    image?: string
    duration?: number
    mask?: boolean
    success?: (result: GeneralCallbackResult) => void
    fail?: (result: GeneralCallbackResult) => void
    complete?: (result: GeneralCallbackResult) => void
  }

  interface ShowModalOption {
    title?: string
    content?: string
    showCancel?: boolean
    cancelText?: string
    cancelColor?: string
    confirmText?: string
    confirmColor?: string
    success?: (result: ShowModalSuccessCallbackResult) => void
    fail?: (result: GeneralCallbackResult) => void
    complete?: (result: GeneralCallbackResult) => void
  }

  interface ShowModalSuccessCallbackResult {
    confirm: boolean
    cancel: boolean
  }

  interface ShowLoadingOption {
    title: string
    mask?: boolean
    success?: (result: GeneralCallbackResult) => void
    fail?: (result: GeneralCallbackResult) => void
    complete?: (result: GeneralCallbackResult) => void
  }

  interface ShowActionSheetOption {
    itemList: string[]
    itemColor?: string
    success?: (result: ShowActionSheetSuccessCallbackResult) => void
    fail?: (result: GeneralCallbackResult) => void
    complete?: (result: GeneralCallbackResult) => void
  }

  interface ShowActionSheetSuccessCallbackResult {
    tapIndex: number
  }

  // 导航相关类型
  interface NavigateToOption {
    url: string
    success?: (result: GeneralCallbackResult) => void
    fail?: (result: GeneralCallbackResult) => void
    complete?: (result: GeneralCallbackResult) => void
  }

  interface RedirectToOption {
    url: string
    success?: (result: GeneralCallbackResult) => void
    fail?: (result: GeneralCallbackResult) => void
    complete?: (result: GeneralCallbackResult) => void
  }

  interface ReLaunchOption {
    url: string
    success?: (result: GeneralCallbackResult) => void
    fail?: (result: GeneralCallbackResult) => void
    complete?: (result: GeneralCallbackResult) => void
  }

  interface SwitchTabOption {
    url: string
    success?: (result: GeneralCallbackResult) => void
    fail?: (result: GeneralCallbackResult) => void
    complete?: (result: GeneralCallbackResult) => void
  }

  interface NavigateBackOption {
    delta?: number
    success?: (result: GeneralCallbackResult) => void
    fail?: (result: GeneralCallbackResult) => void
    complete?: (result: GeneralCallbackResult) => void
  }

  // 系统信息相关类型
  interface GetSystemInfoOption {
    success?: (result: SystemInfo) => void
    fail?: (result: GeneralCallbackResult) => void
    complete?: (result: GeneralCallbackResult) => void
  }

  interface SystemInfo {
    brand: string
    model: string
    pixelRatio: number
    screenWidth: number
    screenHeight: number
    windowWidth: number
    windowHeight: number
    statusBarHeight: number
    language: string
    version: string
    system: string
    platform: string
    fontSizeSetting: number
    SDKVersion: string
    benchmarkLevel: number
    albumAuthorized: boolean
    cameraAuthorized: boolean
    locationAuthorized: boolean
    microphoneAuthorized: boolean
    notificationAuthorized: boolean
    notificationAlertAuthorized: boolean
    notificationBadgeAuthorized: boolean
    notificationSoundAuthorized: boolean
    bluetoothEnabled: boolean
    locationEnabled: boolean
    wifiEnabled: boolean
    safeArea: SafeArea
  }

  interface SafeArea {
    left: number
    right: number
    top: number
    bottom: number
    width: number
    height: number
  }

  // 网络相关类型
  interface GetNetworkTypeOption {
    success?: (result: GetNetworkTypeSuccessCallbackResult) => void
    fail?: (result: GeneralCallbackResult) => void
    complete?: (result: GeneralCallbackResult) => void
  }

  interface GetNetworkTypeSuccessCallbackResult {
    networkType: string
  }

  interface OnNetworkStatusChangeCallbackResult {
    isConnected: boolean
    networkType: string
  }

  // 登录相关类型
  interface LoginOption {
    timeout?: number
    success?: (result: LoginSuccessCallbackResult) => void
    fail?: (result: GeneralCallbackResult) => void
    complete?: (result: GeneralCallbackResult) => void
  }

  interface LoginSuccessCallbackResult {
    code: string
  }

  interface GetUserInfoOption {
    withCredentials?: boolean
    lang?: string
    success?: (result: GetUserInfoSuccessCallbackResult) => void
    fail?: (result: GeneralCallbackResult) => void
    complete?: (result: GeneralCallbackResult) => void
  }

  interface GetUserInfoSuccessCallbackResult {
    userInfo: UserInfo
    rawData: string
    signature: string
    encryptedData: string
    iv: string
  }

  interface UserInfo {
    nickName: string
    avatarUrl: string
    gender: 0 | 1 | 2
    city: string
    province: string
    country: string
    language: string
  }

  // 权限相关类型
  interface GetSettingOption {
    success?: (result: GetSettingSuccessCallbackResult) => void
    fail?: (result: GeneralCallbackResult) => void
    complete?: (result: GeneralCallbackResult) => void
  }

  interface GetSettingSuccessCallbackResult {
    authSetting: Record<string, boolean>
  }

  interface AuthorizeOption {
    scope: string
    success?: (result: GeneralCallbackResult) => void
    fail?: (result: GeneralCallbackResult) => void
    complete?: (result: GeneralCallbackResult) => void
  }

  interface OpenSettingOption {
    success?: (result: OpenSettingSuccessCallbackResult) => void
    fail?: (result: GeneralCallbackResult) => void
    complete?: (result: GeneralCallbackResult) => void
  }

  interface OpenSettingSuccessCallbackResult {
    authSetting: Record<string, boolean>
  }

  // 更新管理器
  interface UpdateManager {
    onCheckForUpdate(callback: (result: OnCheckForUpdateCallbackResult) => void): void
    onUpdateReady(callback: () => void): void
    onUpdateFailed(callback: () => void): void
    applyUpdate(): void
  }

  interface OnCheckForUpdateCallbackResult {
    hasUpdate: boolean
  }

  // 导航栏相关类型
  interface SetNavigationBarTitleOption {
    title: string
    success?: (result: GeneralCallbackResult) => void
    fail?: (result: GeneralCallbackResult) => void
    complete?: (result: GeneralCallbackResult) => void
  }

  interface ShowShareMenuOption {
    withShareTicket?: boolean
    menus?: string[]
    success?: (result: GeneralCallbackResult) => void
    fail?: (result: GeneralCallbackResult) => void
    complete?: (result: GeneralCallbackResult) => void
  }

  // 触摸事件类型
  interface TouchEvent extends BaseEvent {
    touches: Touch[]
    changedTouches: Touch[]
  }

  interface Touch {
    identifier: number
    pageX: number
    pageY: number
    clientX: number
    clientY: number
  }

  // Canvas相关类型
  interface CanvasContext {
    drawImage(imageResource: string, dx: number, dy: number): void
    drawImage(imageResource: string, dx: number, dy: number, dWidth: number, dHeight: number): void
    rotate(rotate: number): void
    draw(reserve?: boolean, callback?: () => void): void
  }

  interface CanvasToTempFilePathOption {
    canvasId: string
    success?: (result: { tempFilePath: string }) => void
    fail?: (result: GeneralCallbackResult) => void
    complete?: (result: GeneralCallbackResult) => void
  }

  // 剪贴板相关类型
  interface SetClipboardDataOption {
    data: string
    success?: (result: GeneralCallbackResult) => void
    fail?: (result: GeneralCallbackResult) => void
    complete?: (result: GeneralCallbackResult) => void
  }

  interface GetClipboardDataOption {
    success?: (result: { data: string }) => void
    fail?: (result: GeneralCallbackResult) => void
    complete?: (result: GeneralCallbackResult) => void
  }

  // 新增媒体选择相关类型
  interface ChooseMediaOption {
    count?: number
    mediaType?: ('image' | 'video')[]
    sourceType?: ('album' | 'camera')[]
    camera?: 'back' | 'front'
    success?: (result: ChooseMediaResult) => void
    fail?: (result: GeneralCallbackResult) => void
    complete?: (result: GeneralCallbackResult) => void
  }

  interface ChooseMediaResult {
    tempFiles: MediaFile[]
  }

  interface MediaFile {
    tempFilePath: string
    size: number
    duration?: number
    height?: number
    width?: number
    thumbTempFilePath?: string
  }

  // 图片预览相关类型
  interface PreviewImageOption {
    urls: string[]
    current?: string
    success?: (result: GeneralCallbackResult) => void
    fail?: (result: GeneralCallbackResult) => void
    complete?: (result: GeneralCallbackResult) => void
  }

  // 文件系统管理器
  interface FileSystemManager {
    readFile(option: ReadFileOption): void
    writeFile(option: WriteFileOption): void
    unlink(option: UnlinkOption): void
    mkdir(option: MkdirOption): void
    rmdir(option: RmdirOption): void
    readdir(option: ReaddirOption): void
    stat(option: StatOption): void
    access(option: AccessOption): void
    copyFile(option: CopyFileOption): void
    rename(option: RenameOption): void
  }

  interface ReadFileOption {
    filePath: string
    encoding?: 'ascii' | 'base64' | 'binary' | 'hex' | 'ucs2' | 'ucs-2' | 'utf16le' | 'utf-16le' | 'utf8' | 'utf-8' | 'latin1'
    success?: (result: { data: string | ArrayBuffer }) => void
    fail?: (result: GeneralCallbackResult) => void
    complete?: (result: GeneralCallbackResult) => void
  }

  interface WriteFileOption {
    filePath: string
    data: string | ArrayBuffer
    encoding?: 'ascii' | 'base64' | 'binary' | 'hex' | 'ucs2' | 'ucs-2' | 'utf16le' | 'utf-16le' | 'utf8' | 'utf-8' | 'latin1'
    success?: (result: GeneralCallbackResult) => void
    fail?: (result: GeneralCallbackResult) => void
    complete?: (result: GeneralCallbackResult) => void
  }

  interface UnlinkOption {
    filePath: string
    success?: (result: GeneralCallbackResult) => void
    fail?: (result: GeneralCallbackResult) => void
    complete?: (result: GeneralCallbackResult) => void
  }

  interface MkdirOption {
    dirPath: string
    recursive?: boolean
    success?: (result: GeneralCallbackResult) => void
    fail?: (result: GeneralCallbackResult) => void
    complete?: (result: GeneralCallbackResult) => void
  }

  interface RmdirOption {
    dirPath: string
    recursive?: boolean
    success?: (result: GeneralCallbackResult) => void
    fail?: (result: GeneralCallbackResult) => void
    complete?: (result: GeneralCallbackResult) => void
  }

  interface ReaddirOption {
    dirPath: string
    success?: (result: { files: string[] }) => void
    fail?: (result: GeneralCallbackResult) => void
    complete?: (result: GeneralCallbackResult) => void
  }

  interface StatOption {
    path: string
    success?: (result: Stats) => void
    fail?: (result: GeneralCallbackResult) => void
    complete?: (result: GeneralCallbackResult) => void
  }

  interface Stats {
    mode: number
    size: number
    lastAccessedTime: number
    lastModifiedTime: number
    isDirectory(): boolean
    isFile(): boolean
  }

  interface AccessOption {
    path: string
    success?: (result: GeneralCallbackResult) => void
    fail?: (result: GeneralCallbackResult) => void
    complete?: (result: GeneralCallbackResult) => void
  }

  interface CopyFileOption {
    srcPath: string
    destPath: string
    success?: (result: GeneralCallbackResult) => void
    fail?: (result: GeneralCallbackResult) => void
    complete?: (result: GeneralCallbackResult) => void
  }

  interface RenameOption {
    oldPath: string
    newPath: string
    success?: (result: GeneralCallbackResult) => void
    fail?: (result: GeneralCallbackResult) => void
    complete?: (result: GeneralCallbackResult) => void
  }

  // 账户信息
  interface AccountInfo {
    miniProgram: {
      appId: string
      envVersion: 'develop' | 'trial' | 'release'
      version: string
    }
    plugin?: {
      appId: string
      version: string
    }
  }

  // 通用回调结果
  interface GeneralCallbackResult {
    errMsg: string
  }

  // 基础事件类型
  interface BaseEvent<T = Record<string, any>, U = Record<string, any>> {
    type: string
    timeStamp: number
    target: {
      id: string
      dataset: T
    }
    currentTarget: {
      id: string
      dataset: U
    }
    detail: any
  }

  // 页面和组件相关类型
  interface Page {
    route?: string
    options?: Record<string, string>
    setData(data: Record<string, any>, callback?: () => void): void
    selectComponent(selector: string): any
    selectAllComponents(selector: string): any[]
    getTabBar(): any
    getPageId(): string
    animate(selector: string, keyframes: any[], duration: number, callback?: () => void): void
    clearAnimation(selector: string, callback?: () => void): void
    getOpenerEventChannel(): EventChannel
  }

  interface Component {
    is: string
    id: string
    dataset: Record<string, any>
    setData(data: Record<string, any>, callback?: () => void): void
    hasBehavior(behavior: any): boolean
    triggerEvent(name: string, detail?: any, options?: any): void
    createSelectorQuery(): SelectorQuery
    createIntersectionObserver(options?: any): IntersectionObserver
    selectComponent(selector: string): any
    selectAllComponents(selector: string): any[]
    getRelationNodes(relationKey: string): any[]
    groupSetData(callback?: () => void): void
    getTabBar(): any
    getPageId(): string
    animate(selector: string, keyframes: any[], duration: number, callback?: () => void): void
    clearAnimation(selector: string, callback?: () => void): void
  }

  interface EventChannel {
    emit(eventName: string, args?: any): void
    on(eventName: string, fn: (...args: any[]) => void): void
    once(eventName: string, fn: (...args: any[]) => void): void
    off(eventName: string, fn?: (...args: any[]) => void): void
  }

  interface SelectorQuery {
    in(component: Component): SelectorQuery
    select(selector: string): NodesRef
    selectAll(selector: string): NodesRef
    selectViewport(): NodesRef
    exec(callback?: (res: any[]) => void): NodesRef[]
  }

  interface NodesRef {
    boundingClientRect(callback?: (res: any) => void): SelectorQuery
    scrollOffset(callback?: (res: any) => void): SelectorQuery
    fields(fields: any, callback?: (res: any) => void): SelectorQuery
    context(callback?: (res: any) => void): SelectorQuery
  }

  interface IntersectionObserver {
    relativeTo(selector: string, margins?: any): IntersectionObserver
    relativeToViewport(margins?: any): IntersectionObserver
    observe(selector: string, callback: (res: any) => void): void
    disconnect(): void
  }
}

// 全局函数声明
declare function App<T extends WechatMiniprogram.App.Option>(options: T & WechatMiniprogram.App.Option): void
declare function Page<T extends WechatMiniprogram.Page.Data<WechatMiniprogram.Page.DataOption>, U extends WechatMiniprogram.Page.CustomOption = {}>(options: WechatMiniprogram.Page.Options<T, U> & U): void
declare function Component<T extends WechatMiniprogram.Component.DataOption, U extends WechatMiniprogram.Component.PropertyOption, V extends WechatMiniprogram.Component.MethodOption>(options: WechatMiniprogram.Component.Options<T, U, V>): void
declare function Behavior<T extends WechatMiniprogram.Behavior.BehaviorOption>(options: T): string
declare function getApp<T = WechatMiniprogram.App.Instance>(): T
declare function getCurrentPages(): WechatMiniprogram.Page.Instance<WechatMiniprogram.IAnyObject, WechatMiniprogram.IAnyObject>[]

// 简化的 Page 声明用于向后兼容
declare function Page<T extends Record<string, any>>(options: T): void
declare function Page(options: any): void
