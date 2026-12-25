export const defaultEngine = 'baidu'

export const enginesMenu: {
  [key: string]: {
    icon: string
    label: string
    link: string
  }
} = {
  google: {
    icon: '/google.svg',
    label: 'Google',
    link: 'https://www.google.com/search?q=',
  },
  baidu: {
    icon: '/baidu.svg',
    label: '百度',
    link: 'https://baidu.com/s?wd=',
  },
  bing: {
    icon: '/bing.svg',
    label: 'Bing',
    link: 'https://www.bing.com/search?q=',
  },
}

export const urlRegex = /^https?:\/\/\S+$/i

// 不带协议的域名或 IPv4，可带端口和路径；必须整串匹配，否则「node.js 教程」会被当成网址
export const bareHostRegex =
  /^((\d{1,3}\.){3}\d{1,3}|([\p{L}\p{N}_-]+\.)+(\p{L}{2,}|xn--[a-z0-9-]+))(:\d+)?([/?#]\S*)?$/iu
