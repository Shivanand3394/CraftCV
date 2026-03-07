import { useRoute, Link } from "wouter";
import { ArrowLeft, Printer } from "lucide-react";
import { useResume } from "@/hooks/use-resumes";
import { Button } from "@/components/ui/button";
import { getDensityClasses, type LayoutDensity } from "@/lib/density-utils";

export default function ResumePreview() {
  const [, params] = useRoute("/resumes/:id/preview");
  const id = params?.id ? parseInt(params.id) : null;
  const { data: resume, isLoading } = useResume(id);

  if (isLoading) return <div className="flex justify-center items-center h-screen">Loading...</div>;
  if (!resume) return <div className="p-10 text-center">Resume not found</div>;

  const content = resume.contentJson as any;
  const tpl = resume.templateId;
  const density = (content?.settings?.layoutDensity || "standard") as LayoutDensity;
  const densityClasses = getDensityClasses(density);

  // Normalized structure ensures skills is always an array
  const skillsArray = Array.isArray(content.skills) ? content.skills : [];

  return (
    <div className="min-h-screen bg-neutral-100 flex flex-col items-center pb-20 print:bg-white print:pb-0">
      
      {/* Top Action Bar - Hidden in print */}
      <div className="w-full bg-white border-b shadow-sm sticky top-0 z-50 print-hide py-3 px-6 flex justify-between items-center">
        <Button variant="ghost" asChild>
          <Link href={`/resumes/${id}/edit`}><ArrowLeft className="w-4 h-4 mr-2" /> Back to Editor</Link>
        </Button>
        <div className="flex gap-4">
          <Button onClick={() => window.print()} className="bg-primary hover:bg-primary/90 text-primary-foreground shadow-md">
            <Printer className="w-4 h-4 mr-2" /> Print / Save as PDF
          </Button>
        </div>
      </div>

      {/* The Printable Page Canvas */}
      <div 
        id="print-area" 
        className={`w-full max-w-[850px] bg-white mt-10 print:mt-0 shadow-2xl print:shadow-none min-h-[1100px] mx-auto box-border overflow-hidden
          ${tpl === 'classic' ? 'font-serif' : 'font-sans'}
        `}
      >
        {/* === TEMPLATE: MODERN === */}
        {tpl === 'modern' && (
          <div className="p-10 md:p-14">
            <header className={`border-b-2 border-neutral-900 ${densityClasses.spacing === 'space-y-1' ? 'pb-4 mb-4' : densityClasses.spacing === 'space-y-3' ? 'pb-8 mb-8' : 'pb-6 mb-6'}`}>
              <h1 className="text-4xl font-bold text-neutral-900 tracking-tight">{content.personalInfo?.fullName || 'Your Name'}</h1>
              <div className="flex flex-wrap gap-x-4 gap-y-1 mt-3 text-sm text-neutral-600 font-medium">
                {content.personalInfo?.email && <span>{content.personalInfo.email}</span>}
                {content.personalInfo?.phone && <><span className="text-neutral-300">•</span><span>{content.personalInfo.phone}</span></>}
                {content.personalInfo?.location && <><span className="text-neutral-300">•</span><span>{content.personalInfo.location}</span></>}
              </div>
            </header>

            {content.summary && (
              <section className={densityClasses.spacing === 'space-y-1' ? 'mb-4' : densityClasses.spacing === 'space-y-3' ? 'mb-8' : 'mb-6'}>
                <p className={`text-neutral-700 ${densityClasses.lineHeight} ${densityClasses.textSize}`}>{content.summary}</p>
              </section>
            )}

            {content.experience?.length > 0 && (
              <section className={densityClasses.spacing === 'space-y-1' ? 'mb-4' : densityClasses.spacing === 'space-y-3' ? 'mb-8' : 'mb-6'}>
                <h2 className="text-lg font-bold text-neutral-900 uppercase tracking-widest mb-4">Experience</h2>
                <div className={densityClasses.spacing}>
                  {content.experience.map((exp: any, i: number) => (
                    <div key={i}>
                      <div className="flex justify-between items-baseline mb-1">
                        <h3 className="font-bold text-neutral-900 text-[16px]">{exp.role}</h3>
                        <span className="text-sm font-medium text-neutral-500 whitespace-nowrap ml-4">{exp.startDate} – {exp.endDate}</span>
                      </div>
                      <div className="text-[15px] font-medium text-neutral-700 mb-2">{exp.company}</div>
                      <div className="text-[14.5px] text-neutral-600 leading-relaxed whitespace-pre-wrap">
                        {exp.description}
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {content.education?.length > 0 && (
              <section className={densityClasses.spacing === 'space-y-1' ? 'mb-4' : densityClasses.spacing === 'space-y-3' ? 'mb-8' : 'mb-6'}>
                <h2 className="text-lg font-bold text-neutral-900 uppercase tracking-widest mb-4">Education</h2>
                <div className={densityClasses.spacing === 'space-y-1' ? 'space-y-2' : densityClasses.spacing === 'space-y-3' ? 'space-y-5' : 'space-y-4'}>
                  {content.education.map((edu: any, i: number) => (
                    <div key={i} className="flex justify-between items-baseline">
                      <div>
                        <h3 className="font-bold text-neutral-900 text-[15px]">{edu.degree}</h3>
                        <div className="text-[14.5px] text-neutral-600">{edu.school}</div>
                      </div>
                      <span className="text-sm font-medium text-neutral-500">{edu.date}</span>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {skillsArray.length > 0 && (
              <section>
                <h2 className="text-lg font-bold text-neutral-900 uppercase tracking-widest mb-4">Skills</h2>
                <div className={`flex flex-wrap ${densityClasses.spacing === 'space-y-1' ? 'gap-1' : densityClasses.spacing === 'space-y-3' ? 'gap-3' : 'gap-2'} ${densityClasses.textSize} text-neutral-700`}>
                  {skillsArray.map((skill: string, i: number) => (
                    <span key={i} className="bg-neutral-100 px-3 py-1 rounded-md border border-neutral-200">{skill}</span>
                  ))}
                </div>
              </section>
            )}
          </div>
        )}

        {/* === TEMPLATE: CLASSIC === */}
        {tpl === 'classic' && (
          <div className="p-12 md:p-16">
            <header className="text-center mb-8">
              <h1 className="text-[42px] font-bold text-black mb-2">{content.personalInfo?.fullName || 'Your Name'}</h1>
              <div className="flex justify-center flex-wrap gap-3 text-[15px] text-neutral-800">
                {content.personalInfo?.location} | {content.personalInfo?.phone} | {content.personalInfo?.email}
              </div>
            </header>

            {content.summary && (
              <section className="mb-8">
                <h2 className="text-xl font-bold border-b border-black pb-1 mb-3 uppercase tracking-wide">Professional Summary</h2>
                <p className="text-[15px] text-neutral-800 leading-relaxed text-justify">{content.summary}</p>
              </section>
            )}

            {content.experience?.length > 0 && (
              <section className="mb-8">
                <h2 className="text-xl font-bold border-b border-black pb-1 mb-4 uppercase tracking-wide">Professional Experience</h2>
                <div className="space-y-6">
                  {content.experience.map((exp: any, i: number) => (
                    <div key={i}>
                      <div className="flex justify-between items-baseline mb-1">
                        <h3 className="font-bold text-[16px] text-black">
                          {exp.company} <span className="font-normal italic text-neutral-700">| {exp.role}</span>
                        </h3>
                        <span className="text-[15px] italic text-neutral-800">{exp.startDate} – {exp.endDate}</span>
                      </div>
                      <div className="text-[14.5px] text-neutral-800 leading-relaxed whitespace-pre-wrap ml-4 pl-2 border-l-2 border-neutral-200 mt-2">
                        {exp.description}
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {content.education?.length > 0 && (
              <section className="mb-8">
                <h2 className="text-xl font-bold border-b border-black pb-1 mb-4 uppercase tracking-wide">Education</h2>
                <div className="space-y-3">
                  {content.education.map((edu: any, i: number) => (
                    <div key={i} className="flex justify-between items-baseline">
                      <div className="text-[15.5px]">
                        <span className="font-bold">{edu.school}</span>, {edu.degree}
                      </div>
                      <span className="text-[15px] italic">{edu.date}</span>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {skillsArray.length > 0 && (
              <section>
                <h2 className="text-xl font-bold border-b border-black pb-1 mb-3 uppercase tracking-wide">Skills</h2>
                <p className="text-[15px] leading-relaxed text-neutral-800">
                  {skillsArray.join(" • ")}
                </p>
              </section>
            )}
          </div>
        )}

        {/* === TEMPLATE: MINIMAL === */}
        {tpl === 'minimal' && (
          <div className="p-10 md:p-14 flex flex-col md:flex-row gap-10">
            {/* Left Column */}
            <div className="md:w-[220px] flex-shrink-0 border-r border-neutral-200 pr-8">
              <h1 className="text-3xl font-light text-neutral-900 mb-6 leading-tight">
                {content.personalInfo?.fullName?.split(' ').map((n: string, i: number) => <div key={i}>{n}</div>) || 'Your Name'}
              </h1>
              
              <div className="space-y-6 text-sm text-neutral-600">
                <div className="space-y-1">
                  <div className="font-medium text-neutral-900 uppercase tracking-wider text-xs mb-2">Contact</div>
                  <div>{content.personalInfo?.email}</div>
                  <div>{content.personalInfo?.phone}</div>
                  <div>{content.personalInfo?.location}</div>
                </div>

                {skillsArray.length > 0 && (
                  <div className="space-y-2">
                    <div className="font-medium text-neutral-900 uppercase tracking-wider text-xs mb-2">Expertise</div>
                    <ul className="space-y-1">
                      {skillsArray.map((skill: string, i: number) => (
                        <li key={i}>{skill}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>

            {/* Right Column */}
            <div className="flex-1 space-y-10 py-2">
              {content.summary && (
                <section>
                  <p className="text-[16px] leading-relaxed text-neutral-700 font-light">{content.summary}</p>
                </section>
              )}

              {content.experience?.length > 0 && (
                <section>
                  <h2 className="text-xs font-bold text-neutral-400 uppercase tracking-[0.2em] mb-5">Experience</h2>
                  <div className="space-y-8">
                    {content.experience.map((exp: any, i: number) => (
                      <div key={i} className="relative">
                        <div className="text-sm font-medium text-neutral-400 mb-1">{exp.startDate} – {exp.endDate}</div>
                        <h3 className="text-lg font-medium text-neutral-900">{exp.role}</h3>
                        <div className="text-[15px] text-neutral-500 mb-3">{exp.company}</div>
                        <div className="text-[14px] leading-relaxed text-neutral-700 whitespace-pre-wrap font-light">
                          {exp.description}
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {content.education?.length > 0 && (
                <section>
                  <h2 className="text-xs font-bold text-neutral-400 uppercase tracking-[0.2em] mb-5">Education</h2>
                  <div className="space-y-6">
                    {content.education.map((edu: any, i: number) => (
                      <div key={i}>
                        <div className="text-sm font-medium text-neutral-400 mb-1">{edu.date}</div>
                        <h3 className="text-[16px] font-medium text-neutral-900">{edu.degree}</h3>
                        <div className="text-[14.5px] text-neutral-600 font-light">{edu.school}</div>
                      </div>
                    ))}
                  </div>
                </section>
              )}
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
