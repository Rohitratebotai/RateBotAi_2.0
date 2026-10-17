import { FiArrowUpRight } from "react-icons/fi";

interface LogoItem {
  name: string;
  image: string;
  href?: string;
}

const logos: LogoItem[] = [
  { name: "Granola", image: "/images/granola.svg", href: "#" },
  { name: "Turbopuffer", image: "/images/turbopuffer.svg" },
  { name: "Parallel", image: "/images/parallel.svg" },
  { name: "Modal", image: "/images/modal.svg", href: "#" },
  { name: "Wispr Flow", image: "/images/wispr-flow.svg" },
  { name: "Railway", image: "/images/railway.svg", href: "#" },
  { name: "Listen", image: "/images/listen.svg" },
  { name: "Taskrabbit", image: "/images/taskrabbit.svg", href: "#" },
  { name: "AUC", image: "/images/auc.svg" },
  { name: "Wordsmith", image: "/images/wordsmith.svg" },
];

export default function LogoGrid() {
  return (
    <section className="w-full overflow-hidden bg-[#fafafa]">
      <div className="mx-auto grid w-full grid-cols-2 border-l border-t border-[#e1e3e8] sm:grid-cols-3 lg:grid-cols-5">
        {logos.map((logo) => {
          const content = (
            <>
              {logo.href && (
                <FiArrowUpRight
                  size={16}
                  className="absolute right-4 top-4 text-[#a0aabb]"
                />
              )}

              <img
                src={logo.image}
                alt={logo.name}
                className="h-auto max-h-10 w-auto max-w-[75%] object-contain"
                loading="lazy"
              />
            </>
          );

          return (
            <div
              key={logo.name}
              className="relative flex h-[100px] items-center justify-center border-b border-r border-[#e1e3e8] px-5 transition-colors duration-200 hover:bg-white sm:h-[120px]"
            >
              {logo.href ? (
                <a
                  href={logo.href}
                  aria-label={`Visit ${logo.name}`}
                  className="flex h-full w-full items-center justify-center"
                >
                  {content}
                </a>
              ) : (
                content
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}