import {
  siAnthropic,
  siClaude,
  siCloudflare,
  siDocker,
  siExpo,
  siExpress,
  siFastapi,
  siFirebase,
  siFlask,
  siFlutter,
  siGit,
  siGithub,
  siGooglegemini,
  siGraphql,
  siHtml5,
  siJavascript,
  siJsonwebtokens,
  siMysql,
  siNextdotjs,
  siNodedotjs,
  siOpencv,
  siPhp,
  siPostgresql,
  siPrisma,
  siPython,
  siReact,
  siRedis,
  siSocketdotio,
  siSqlite,
  siSupabase,
  siTailwindcss,
  siTypescript,
  siVercel,
  siVite,
  siWoocommerce,
  siWordpress,
} from 'simple-icons'

// OpenAI knot removed from simple-icons v16; verified 24x24 official brand mark path.
const OPENAI_PATH =
  'M22.2819 9.8211a5.9847 5.9847 0 0 0-.5157-4.9108 6.0462 6.0462 0 0 0-6.5098-2.9A6.0651 6.0651 0 0 0 4.9807 4.1818a5.9847 5.9847 0 0 0-3.9977 2.9 6.0462 6.0462 0 0 0 .7427 7.0966 5.98 5.98 0 0 0 .511 4.9107 6.051 6.051 0 0 0 6.5146 2.9001A5.9847 5.9847 0 0 0 13.2599 24a6.0557 6.0557 0 0 0 5.7718-4.2058 5.9894 5.9894 0 0 0 3.9977-2.9001 6.0557 6.0557 0 0 0-.7475-7.0729zm-9.022 12.6081a4.4755 4.4755 0 0 1-2.8764-1.0408l.1419-.0804 4.7783-2.7582a.7948.7948 0 0 0 .3927-.6813v-6.7369l2.02 1.1686a.071.071 0 0 1 .038.052v5.5826a4.504 4.504 0 0 1-4.4945 4.4944zm-9.6607-4.1254a4.4708 4.4708 0 0 1-.5346-3.0137l.142.0852 4.783 2.7582a.7712.7712 0 0 0 .7806 0l5.8428-3.3685v2.3324a.0804.0804 0 0 1-.0332.0615L9.74 19.9502a4.4992 4.4992 0 0 1-6.1408-1.6464zM2.3408 7.8956a4.485 4.485 0 0 1 2.3655-1.9728V11.6a.7664.7664 0 0 0 .3879.6765l5.8144 3.3543-2.0201 1.1685a.0757.0757 0 0 1-.071 0l-4.8303-2.7865A4.504 4.504 0 0 1 2.3408 7.872zm16.5963 3.8558L13.1038 8.364 15.1192 7.2a.0757.0757 0 0 1 .071 0l4.8303 2.7913a4.4944 4.4944 0 0 1-.6765 8.1042v-5.6772a.79.79 0 0 0-.407-.667zm2.0107-3.0231l-.142-.0852-4.7735-2.7818a.7759.7759 0 0 0-.7854 0L9.409 9.2297V6.8974a.0662.0662 0 0 1 .0284-.0615l4.8303-2.7866a4.4992 4.4992 0 0 1 6.6802 4.66zM8.3065 12.863l-2.02-1.1638a.0804.0804 0 0 1-.038-.0567V6.0742a4.4992 4.4992 0 0 1 7.3757-3.4537l-.142.0805L8.704 5.459a.7948.7948 0 0 0-.3927.6813zm1.0976-2.3654l2.602-1.4998 2.6069 1.4998v2.9994l-2.5974 1.4997-2.6067-1.4997Z'

const MONOCHROME_BRAND_COLOR = 'text-[#1d1d1f] dark:text-[#f5f5f7]'

const BRAND_ICON_MAP = {
  // Frontend
  react: { path: siReact.path, colorClass: 'text-[#087EA4] dark:text-[#61DAFB]' },
  nextjs: { path: siNextdotjs.path, colorClass: MONOCHROME_BRAND_COLOR },
  typescript: { path: siTypescript.path, colorClass: 'text-[#3178C6]' },
  tailwind: { path: siTailwindcss.path, colorClass: 'text-[#0891B2] dark:text-[#06B6D4]' },
  javascript: { path: siJavascript.path, colorClass: 'text-[#D9A700] dark:text-[#F7DF1E]' },
  vite: { path: siVite.path, colorClass: 'text-[#646CFF]' },
  html: { path: siHtml5.path, colorClass: 'text-[#E34F26]' },
  flutter: { path: siFlutter.path, colorClass: 'text-[#02569B] dark:text-[#45D1FD]' },
  expo: { path: siExpo.path, colorClass: MONOCHROME_BRAND_COLOR },

  // Backend
  node: { path: siNodedotjs.path, colorClass: 'text-[#339933]' },
  express: { path: siExpress.path, colorClass: MONOCHROME_BRAND_COLOR },
  python: { path: siPython.path, colorClass: 'text-[#3776AB]' },
  fastapi: { path: siFastapi.path, colorClass: 'text-[#009688]' },
  flask: { path: siFlask.path, colorClass: MONOCHROME_BRAND_COLOR },
  graphql: { path: siGraphql.path, colorClass: 'text-[#E10098]' },
  websocket: { path: siSocketdotio.path, colorClass: MONOCHROME_BRAND_COLOR },
  auth: { path: siJsonwebtokens.path, colorClass: MONOCHROME_BRAND_COLOR },

  // Data & Cloud
  postgres: { path: siPostgresql.path, colorClass: 'text-[#4169E1] dark:text-[#6387F2]' },
  supabase: { path: siSupabase.path, colorClass: 'text-[#28A872] dark:text-[#3ECF8E]' },
  firebase: { path: siFirebase.path, colorClass: 'text-[#DD2C00] dark:text-[#FFCA28]' },
  sqlite: { path: siSqlite.path, colorClass: 'text-[#003B57] dark:text-[#5CA9E6]' },
  redis: { path: siRedis.path, colorClass: 'text-[#DC382D]' },
  prisma: { path: siPrisma.path, colorClass: MONOCHROME_BRAND_COLOR },
  docker: { path: siDocker.path, colorClass: 'text-[#2496ED]' },
  vercel: { path: siVercel.path, colorClass: MONOCHROME_BRAND_COLOR },
  cloudflare: { path: siCloudflare.path, colorClass: 'text-[#F38020]' },
  git: { path: siGit.path, colorClass: 'text-[#F05032]' },
  github: { path: siGithub.path, colorClass: MONOCHROME_BRAND_COLOR },

  // AI & Vision
  anthropic: { path: siAnthropic.path, colorClass: 'text-[#D97757]' },
  claude: { path: siClaude.path, colorClass: 'text-[#D97757]' },
  openai: { path: OPENAI_PATH, colorClass: MONOCHROME_BRAND_COLOR },
  gemini: { path: siGooglegemini.path, colorClass: 'text-[#4285F4]' },
  opencv: { path: siOpencv.path, colorClass: 'text-[#5C3EE8] dark:text-[#8169F6]' },

  // CMS & Web
  wordpress: { path: siWordpress.path, colorClass: 'text-[#21759B] dark:text-[#3B9BC7]' },
  woocommerce: { path: siWoocommerce.path, colorClass: 'text-[#96588A] dark:text-[#BE7DB1]' },
  php: { path: siPhp.path, colorClass: 'text-[#777BB4]' },
  mysql: { path: siMysql.path, colorClass: 'text-[#4479A1]' },
}

function renderGeometricIcon(iconId, className) {
  switch (iconId) {
    case 'biometrics':
      return (
        <svg
          className={`${className} ${MONOCHROME_BRAND_COLOR}`}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M4 8V6a2 2 0 0 1 2-2h2M16 4h2a2 2 0 0 1 2 2v2M20 16v2a2 2 0 0 1-2 2h-2M8 20H6a2 2 0 0 1-2-2v-2" />
          <circle cx="9.25" cy="9.75" r="0.9" fill="currentColor" stroke="none" />
          <circle cx="14.75" cy="9.75" r="0.9" fill="currentColor" stroke="none" />
          <path d="M12 9.5v3.25a.75.75 0 0 1-.75.75h-.5" />
          <path d="M9 15.25a4.2 4.2 0 0 0 6 0" />
        </svg>
      )
    case 'rag':
      return (
        <svg
          className={`${className} ${MONOCHROME_BRAND_COLOR}`}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M12 2.75 4.75 5.8v5.55c0 4.65 3.1 8.85 7.25 9.9 4.15-1.05 7.25-5.25 7.25-9.9V5.8L12 2.75Z" />
          <path d="m9.25 12.25 1.85 1.85 3.65-4.1" />
        </svg>
      )
    case 'headless':
      return (
        <svg
          className={`${className} ${MONOCHROME_BRAND_COLOR}`}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <rect x="3.5" y="4.5" width="7" height="5.5" rx="1.5" />
          <rect x="13.5" y="14" width="7" height="5.5" rx="1.5" />
          <path d="M10.5 7.25h4a2.5 2.5 0 0 1 2.5 2.5V14" />
          <path d="M13.5 16.75h-4a2.5 2.5 0 0 1-2.5-2.5V10" />
        </svg>
      )
    case 'speed':
      return (
        <svg
          className={`${className} text-[#1f9d55] dark:text-[#34c759]`}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M4.93 17.5a8.5 8.5 0 1 1 14.14 0" />
          <path d="M12 13.5 15.6 9.3" />
          <circle cx="12" cy="13.5" r="1.25" fill="currentColor" stroke="none" />
          <path d="M7.2 8.7l.9.9M12 6.5v1.3M16.8 8.7l-.9.9" />
        </svg>
      )
    default:
      return (
        <svg
          className={`${className} ${MONOCHROME_BRAND_COLOR}`}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M12 3.25 3.5 7.75 12 12.25l8.5-4.5L12 3.25Z" />
          <path d="m3.5 12 8.5 4.5 8.5-4.5" />
          <path d="m3.5 16.25 8.5 4.5 8.5-4.5" />
        </svg>
      )
  }
}

/**
 * Renders an authentic official Simple Icons SVG mark or an SF-Symbol-grade
 * geometric vector with dark/light-aware brand color contrast.
 */
export default function TechBrandIcon({ iconId, className = 'h-6 w-6' }) {
  const brand = BRAND_ICON_MAP[iconId]

  if (brand) {
    return (
      <svg
        className={`${className} ${brand.colorClass}`}
        viewBox="0 0 24 24"
        fill="currentColor"
        aria-hidden="true"
      >
        <path d={brand.path} />
      </svg>
    )
  }

  return renderGeometricIcon(iconId, className)
}
