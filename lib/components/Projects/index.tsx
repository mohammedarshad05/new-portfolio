import { projects } from "@/lib/data/projects";
import { ThreeHangingTag } from "@/lib/components/HangingTag";
import { ProjectCard } from "@/lib/components/ProjectsShowcase/ProjectCard";

type Props = {
  limit?: number;
  showAllLink?: boolean;
  featured?: boolean;
  label?: string;
  title?: string;
  intro?: string;
};

const RISE_STAGGER = 0.15;
const RISE_DURATION = 0.7;
const SEPARATE_STAGGER = 0.15;
const COLUMNS = 3;
const rowRiseSpan = (COLUMNS - 1) * RISE_STAGGER + RISE_DURATION;

export function Projects({
  limit = projects.length,
  showAllLink = false,
  featured = false,
  label = "Featured Projects",
  title = "Things I've built",
  intro = "",
}: Props) {
  const visibleProjects = projects.slice(0, limit);

  return (
    <section
      id="projects"
      className={
        featured
          ? "px-[16px] py-[50px] min-[481px]:px-[24px] min-[1281px]:py-[100px]"
          : "px-[16px] py-[140px] min-[481px]:px-[24px]"
      }
    >
      <div className="mx-auto max-w-[1440px]">
        <div className="mb-[48px]">
          <ThreeHangingTag label={label} />
          <h2 className="mt-[12px] text-[clamp(2rem,4vw,3rem)] font-extrabold tracking-[-0.02em] text-[var(--text)]">
            {title}
            <span className="accent-dot">.</span>
          </h2>
          {intro && (
            <p className="mt-[14px] max-w-[620px] leading-[1.7] text-[var(--text-muted)]">{intro}</p>
          )}
        </div>

        <div
          className={
            featured
              ? "grid grid-cols-1 items-stretch gap-[24px] min-[641px]:max-[1024px]:flex min-[641px]:max-[1024px]:snap-x min-[641px]:max-[1024px]:snap-mandatory min-[641px]:max-[1024px]:gap-[20px] min-[641px]:max-[1024px]:overflow-x-auto min-[641px]:max-[1024px]:pb-[12px] min-[641px]:max-[1024px]:[scrollbar-width:none] min-[641px]:max-[1024px]:[&::-webkit-scrollbar]:hidden"
              : "grid grid-cols-1 items-stretch gap-[24px] min-[641px]:grid-cols-2 min-[1025px]:grid-cols-3"
          }
        >
          {visibleProjects.map((project, i) => {
            const col = i % COLUMNS;
            return (
              <ProjectCard
                key={project.id}
                project={project}
                riseDelay={col * RISE_STAGGER}
                separateDelay={rowRiseSpan + col * SEPARATE_STAGGER}
              />
            );
          })}
        </div>

        {showAllLink && (
          <div className="mt-[40px] flex justify-center">
            <span className="group relative z-0 inline-block cursor-pointer">
              <span className="absolute inset-0 -z-[1] translate-x-[8px] translate-y-[8px] rounded-[6px] bg-[rgba(7,8,15,0.08)] transition-[background] duration-200 group-hover:bg-[#07080f]" />
              <a
                href="/projects"
                className="inline-flex w-fit cursor-pointer items-center justify-center gap-[8px] rounded-[6px] border-2 border-dashed border-[#07080f] bg-[var(--card-orange)] px-[24px] py-[12px] font-[var(--font-display)] text-[0.85rem] font-extrabold tracking-[0.01em] text-white no-underline"
              >
                See all projects
              </a>
            </span>
          </div>
        )}
      </div>
    </section>
  );
}
