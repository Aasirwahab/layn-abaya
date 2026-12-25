import './style.css'
export const viewport={colorScheme:'only light'}
export const metadata = {other:{'darkreader-lock':''},title:'LAYN · The art of the flowing abaya'}
export default function Layout({children}:{children:React.ReactNode}){
  return <html lang="en"><body>{children}</body></html>
}
