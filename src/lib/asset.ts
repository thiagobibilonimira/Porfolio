/**
 * Ruta a un archivo de /public respetando la base del sitio
 * (en GitHub Pages el sitio vive en una subcarpeta, p. ej. /Porfolio/).
 */
export const asset = (path: string) => import.meta.env.BASE_URL + path.replace(/^\//, '')
