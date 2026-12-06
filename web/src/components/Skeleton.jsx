export const Box = ({ className = '' }) => <div className={`shimmer rounded-[14px] ${className}`} />;

export function ProductCardSkeleton() {
  return (
    <div>
      <Box className="aspect-[3/4] rounded-[18px]" />
      <Box className="h-4 w-3/4 mt-3" />
      <Box className="h-4 w-1/3 mt-2" />
    </div>
  );
}

export function PageSkeleton() {
  return (
    <div className="max-w-[1400px] mx-auto px-5 md:px-8 py-10">
      <Box className="h-8 w-48 mb-8" />
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {Array.from({ length: 8 }, (_, i) => <ProductCardSkeleton key={i} />)}
      </div>
    </div>
  );
}
