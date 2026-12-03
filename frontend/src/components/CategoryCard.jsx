import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import EditorialImage from './EditorialImage';

export default function CategoryCard({ category }) {
  return (
    <Link
      to={category.path}
      className="group relative overflow-hidden rounded-3xl aspect-[4/5] bg-[#F8EDEF] border border-[#A66B83]/15 block"
    >
      <EditorialImage
        src={category.image}
        alt={`${category.name} editorial category`}
        width={400}
        height={500}
        className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-[#292329]/80 via-[#292329]/20 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 p-5 text-white flex items-end justify-between gap-2">
        <div>
          <h3 className="font-editorial text-xl sm:text-2xl font-semibold leading-tight">
            {category.name}
          </h3>
          <p className="text-xs text-white/80 line-clamp-1 mt-1">
            Explore stories
          </p>
        </div>
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/20 backdrop-blur-xs group-hover:bg-[#A66B83] transition-colors">
          <ArrowUpRight className="w-4 h-4" />
        </span>
      </div>
    </Link>
  );
}
