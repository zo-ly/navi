// Next 16 移除了 next lint，改为直接跑 ESLint（flat config）
import coreWebVitals from 'eslint-config-next/core-web-vitals'
import prettierRecommended from 'eslint-plugin-prettier/recommended'

const config = [
  { ignores: ['.next/', 'node_modules/', 'test-results/', 'next-env.d.ts'] },
  ...coreWebVitals,
  prettierRecommended,
  {
    rules: {
      // 本项目大量依赖「挂载后从 localStorage 恢复状态 / setTimeout 动画过渡」
      // 的写法，SSR 下只能在 effect 里 setState，关掉这条新增的严格规则
      'react-hooks/set-state-in-effect': 'off',
    },
  },
]

export default config
