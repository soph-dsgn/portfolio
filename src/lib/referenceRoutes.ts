export const referenceSource = 'https://www.abhisekmishra.com'
export const referenceLink = (path: string) => import.meta.env.BASE_URL + path.replace(/^\//, '')
export const referencePath = '/' + window.location.pathname.slice(import.meta.env.BASE_URL.length).replace(/\/$/, '')
