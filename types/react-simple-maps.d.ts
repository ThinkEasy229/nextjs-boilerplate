declare module "react-simple-maps" {
  import type { ComponentType, ReactNode, SVGProps } from "react"

  export interface GeographyShape {
    rsmKey: string
    [key: string]: unknown
  }

  export const ComposableMap: ComponentType<{
    projection?: string
    projectionConfig?: Record<string, unknown>
    width?: number
    height?: number
    style?: React.CSSProperties
    className?: string
    children?: ReactNode
  }>

  export const Geographies: ComponentType<{
    geography: string | Record<string, unknown> | unknown[]
    children: (args: { geographies: GeographyShape[] }) => ReactNode
  }>

  export const Geography: ComponentType<
    {
      geography: GeographyShape
      style?: Record<string, React.CSSProperties>
    } & SVGProps<SVGPathElement>
  >

  export const Marker: ComponentType<
    {
      coordinates: [number, number]
      children?: ReactNode
    } & SVGProps<SVGGElement>
  >

  export const ZoomableGroup: ComponentType<{ center?: [number, number]; zoom?: number; children?: ReactNode }>
}
