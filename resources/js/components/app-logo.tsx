import { useAssetUrl } from '@/lib/url';

export default function AppLogo() {
    const asset = useAssetUrl();

    return (
        <>
            <div className="flex aspect-square size-8 items-center justify-center rounded-md bg-brand-50 ring-1 ring-brand-200">
                <img src={asset('/images/emblem.png')} alt="Cleofos emblem" className="size-7 object-contain" />
            </div>
            <div className="ml-1 grid flex-1 text-left text-sm">
                <span className="mb-0.5 truncate leading-none font-bold tracking-wide">CLEOFOS</span>
                <span className="truncate text-[10px] leading-none text-muted-foreground">Operations Hub</span>
            </div>
        </>
    );
}
