declare module 'dom-to-image-more' {
  interface Options {
    width?: number
    height?: number
    quality?: number
  }
  const domtoimage: {
    toPng: (node: HTMLElement, options?: Options) => Promise<string>
  }
  export default domtoimage
}
