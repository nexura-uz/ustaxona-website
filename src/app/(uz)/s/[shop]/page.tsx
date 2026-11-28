import { ShopView, shopMetadata, shopParams } from '@/components/shop-page'

export const generateStaticParams = shopParams
export const generateMetadata = (props: PageProps<'/s/[shop]'>) => shopMetadata('uz', props)

export default function Page(props: PageProps<'/s/[shop]'>) {
  return <ShopView lang="uz" params={props.params} />
}
