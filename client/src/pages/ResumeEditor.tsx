import { useEffect, useState } from "react";
import { useRoute, Link } from "wouter";
import { useForm, useFieldArray } from "react-hook-form";
import { useDebounce } from "use-debounce";
import {
  ArrowLeft,
  Save,
  Plus,
  Trash2,
  Printer,
  CheckCircle2,
  Loader2,
  GripVertical,
} from "lucide-react";
import { AppLayout } from "@/components/layout/AppLayout";
import { useResume, useUpdateResume } from "@/hooks/use-resumes";
import { AiRewriteButton } from "@/components/ai/AiRewriteButton";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Card } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { DENSITY_OPTIONS } from "@/lib/density-utils";

const TEMPLATES = [
  { id: "modern", name: "Modern (Clean & Professional)" },
  { id: "classic", name: "Classic (Serif, Elegant)" },
  { id: "minimal", name: "Minimal (Sparse, Spaced)" },
];

export default function ResumeEditor() {
  const [, params] = useRoute("/resumes/:id/edit");
  const id = params?.id ? parseInt(params.id) : null;
  const { data: resume, isLoading } = useResume(id);
  const updateResume = useUpdateResume();
  const { toast } = useToast();

  const [saveState, setSaveState] = useState<
    "idle" | "saving" | "saved" | "error"
  >("idle");

  const {
    register,
    control,
    watch,
    reset,
    setValue,
    getValues,
    formState: { isDirty },
  } = useForm({
    defaultValues: {
      title: "",
      templateId: "modern",
      contentJson: {
        personalInfo: { fullName: "", email: "", phone: "", location: "" },
        summary: "",
        experience: [] as any[],
        education: [] as any[],
        skills: [] as string[],
        settings: {
          layoutDensity: "standard",
        },
      },
    },
  });

  const formData = watch();
  const [debouncedData] = useDebounce(formData, 800);

  const {
    fields: expFields,
    append: appendExp,
    remove: removeExp,
  } = useFieldArray({ control, name: "contentJson.experience" });
  const {
    fields: eduFields,
    append: appendEdu,
    remove: removeEdu,
  } = useFieldArray({ control, name: "contentJson.education" });

  useEffect(() => {
    if (resume && !isDirty) {
      // Check localStorage for newer data (stale data protection)
      const localStore = JSON.parse(
        localStorage.getItem("resume-craft-data") || "{}",
      );
      const localResume = localStore[id as number];

      let dataToUse = resume;

      if (
        localResume &&
        localResume.updatedAt &&
        new Date(localResume.updatedAt) > new Date(resume.updatedAt)
      ) {
        console.log("Loading newer data from localStorage");
        dataToUse = {
          ...resume,
          ...localResume,
        };
      }

      // Initialize form
      let content = { ...dataToUse.contentJson };

      // Compatibility mapping for legacy data
      if (typeof content.skills === "string") {
        content.skills = content.skills
          .split(",")
          .map((s: string) => s.trim())
          .filter(Boolean);
      }

      if (Array.isArray(content.education)) {
        content.education = content.education.map((edu: any) => {
          if (!edu.date && (edu.startDate || edu.endDate)) {
            return {
              ...edu,
              date: `${edu.startDate || ""} - ${edu.endDate || ""}`.trim(),
            };
          }
          return edu;
        });
      }

      // Migrate any top-level layoutDensity to contentJson.settings for backward compatibility
      if ((dataToUse as any).layoutDensity && !content.settings?.layoutDensity) {
        content.settings = {
          ...content.settings,
          layoutDensity: (dataToUse as any).layoutDensity,
        };
      }

      reset({
        title: dataToUse.title,
        templateId: dataToUse.templateId,
        contentJson: content,
      });
    } else if (!resume && !isLoading && id) {
      // fallback to localStorage if available
      const localStore = JSON.parse(
        localStorage.getItem("resume-craft-data") || "{}",
      );
      const localResume = localStore[id];
      if (localResume) {
        reset(localResume);
      }
    }
  }, [resume, isLoading, reset, id]);

  // Migration logic for old localStorage keys and top-level layoutDensity
  useEffect(() => {
    if (!id) return;
    const oldKey = `resume-craft-data-${id}`;
    const oldData = localStorage.getItem(oldKey);
    if (oldData) {
      const mainStore = JSON.parse(
        localStorage.getItem("resume-craft-data") || "{}",
      );
      if (!mainStore[id]) {
        mainStore[id] = JSON.parse(oldData);
        localStorage.setItem("resume-craft-data", JSON.stringify(mainStore));
      }
      localStorage.removeItem(oldKey);
    }

    // Migrate top-level layoutDensity from localStorage to contentJson.settings
    const mainStore = JSON.parse(
      localStorage.getItem("resume-craft-data") || "{}",
    );
    const storedResume = mainStore[id];
    if (storedResume && storedResume.layoutDensity && !storedResume.contentJson?.settings?.layoutDensity) {
      storedResume.contentJson = storedResume.contentJson || {};
      storedResume.contentJson.settings = {
        ...storedResume.contentJson.settings,
        layoutDensity: storedResume.layoutDensity,
      };
      delete storedResume.layoutDensity;
      mainStore[id] = storedResume;
      localStorage.setItem("resume-craft-data", JSON.stringify(mainStore));
    }
  }, [id]);

  // Autosave logic
  useEffect(() => {
    if (isDirty && debouncedData && id) {
      setSaveState("saving");

      // Save to localStorage with safety check
      const payloadToSave = {
        id,
        title: debouncedData.title,
        templateId: debouncedData.templateId,
        contentJson: debouncedData.contentJson,
        updatedAt: new Date().toISOString(),
      };

      updateResume.mutate(
        { id, ...payloadToSave },
        {
          onSuccess: (data) => {
            setSaveState("saved");

            // Update localStorage after successful backend save
            const localData = JSON.parse(
              localStorage.getItem("resume-craft-data") || "{}",
            );
            localData[id] = {
              ...payloadToSave,
              updatedAt: data.updatedAt, // Use server timestamp
            };
            localStorage.setItem(
              "resume-craft-data",
              JSON.stringify(localData),
            );

            setTimeout(() => setSaveState("idle"), 2000);
          },
          onError: () => {
            setSaveState("error");
            // Still save to localStorage as a fallback even if backend fails
            const localData = JSON.parse(
              localStorage.getItem("resume-craft-data") || "{}",
            );
            localData[id] = payloadToSave;
            localStorage.setItem(
              "resume-craft-data",
              JSON.stringify(localData),
            );
          },
        },
      );
    }
  }, [debouncedData, isDirty, id]);

  if (isLoading)
    return (
      <AppLayout>
        <div className="flex justify-center p-20">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      </AppLayout>
    );
  if (!resume && !isLoading)
    return (
      <AppLayout>
        <div className="p-10 text-center">Resume not found</div>
      </AppLayout>
    );

  return (
    <AppLayout>
      <div className="max-w-5xl mx-auto pb-20">
        {/* Editor Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8 bg-card p-4 rounded-2xl border border-border shadow-sm sticky top-2 z-20">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="icon"
              asChild
              className="rounded-full"
            >
              <Link href="/">
                <ArrowLeft className="w-5 h-5" />
              </Link>
            </Button>
            <div>
              <Input
                {...register("title")}
                className="text-xl font-bold font-display border-transparent hover:border-border focus:border-primary px-2 h-9 -ml-2 rounded-lg bg-transparent transition-all w-64 md:w-80"
                placeholder="Resume Title"
              />
            </div>
          </div>

          <div className="flex items-center gap-4 w-full md:w-auto">
            <div className="flex items-center gap-2 text-sm text-muted-foreground bg-muted/30 px-3 py-1.5 rounded-full">
              {saveState === "saving" && (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-primary" />{" "}
                  Saving...
                </>
              )}
              {saveState === "saved" && (
                <>
                  <CheckCircle2 className="w-3.5 h-3.5 text-green-500" /> Saved
                </>
              )}
              {saveState === "idle" && (
                <>
                  <Save className="w-3.5 h-3.5" /> Autosaved
                </>
              )}
              {saveState === "error" && (
                <>
                  <span className="w-2 h-2 rounded-full bg-destructive" /> Error
                </>
              )}
            </div>
            <div className="h-6 w-px bg-border hidden md:block"></div>
            <Select
              value={formData.templateId}
              onValueChange={(v) =>
                setValue("templateId", v, { shouldDirty: true })
              }
            >
              <SelectTrigger className="w-[180px] h-9 rounded-xl font-medium">
                <SelectValue placeholder="Template" />
              </SelectTrigger>
              <SelectContent>
                {TEMPLATES.map((t) => (
                  <SelectItem key={t.id} value={t.id}>
                    {t.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select
              value={formData.contentJson?.settings?.layoutDensity || "standard"}
              onValueChange={(v) =>
                setValue("contentJson.settings.layoutDensity", v, { shouldDirty: true })
              }
            >
              <SelectTrigger className="w-[140px] h-9 rounded-xl font-medium">
                <SelectValue placeholder="Density" />
              </SelectTrigger>
              <SelectContent>
                {DENSITY_OPTIONS.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button
              asChild
              size="sm"
              className="h-9 px-4 rounded-xl shadow-md hover-elevate"
            >
              <Link href={`/resumes/${id}/preview`}>
                <Printer className="w-4 h-4 mr-2" /> Preview & Print
              </Link>
            </Button>
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-[1fr_300px] lg:grid-cols-[1fr_350px]">
          {/* Main Form Area */}
          <div className="space-y-6">
            <Accordion
              type="multiple"
              defaultValue={[
                "personal",
                "summary",
                "experience",
                "education",
                "skills",
              ]}
              className="space-y-4"
            >
              {/* Personal Info */}
              <AccordionItem
                value="personal"
                className="bg-card border border-border/60 rounded-2xl overflow-hidden shadow-sm"
              >
                <AccordionTrigger className="px-6 py-4 hover:no-underline hover:bg-muted/30 font-semibold text-lg">
                  Personal Information
                </AccordionTrigger>
                <AccordionContent className="px-6 pb-6 pt-2">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div className="space-y-2">
                      <Label className="text-muted-foreground">Full Name</Label>
                      <Input
                        {...register("contentJson.personalInfo.fullName")}
                        className="rounded-xl h-11"
                        placeholder="Jane Doe"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-muted-foreground">
                        Email Address
                      </Label>
                      <Input
                        {...register("contentJson.personalInfo.email")}
                        type="email"
                        className="rounded-xl h-11"
                        placeholder="jane@example.com"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-muted-foreground">
                        Phone Number
                      </Label>
                      <Input
                        {...register("contentJson.personalInfo.phone")}
                        className="rounded-xl h-11"
                        placeholder="+1 (555) 123-4567"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-muted-foreground">Location</Label>
                      <Input
                        {...register("contentJson.personalInfo.location")}
                        className="rounded-xl h-11"
                        placeholder="New York, NY"
                      />
                    </div>
                  </div>
                </AccordionContent>
              </AccordionItem>

              {/* Professional Summary */}
              <AccordionItem
                value="summary"
                className="bg-card border border-border/60 rounded-2xl overflow-hidden shadow-sm"
              >
                <AccordionTrigger className="px-6 py-4 hover:no-underline hover:bg-muted/30 font-semibold text-lg">
                  Professional Summary
                </AccordionTrigger>
                <AccordionContent className="px-6 pb-6 pt-2">
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <Label className="text-muted-foreground">
                        Executive Summary
                      </Label>
                      <AiRewriteButton
                        currentText={watch("contentJson.summary")}
                        onRewrite={(text) =>
                          setValue("contentJson.summary", text, {
                            shouldDirty: true,
                          })
                        }
                      />
                    </div>
                    <Textarea
                      {...register("contentJson.summary")}
                      className="min-h-[120px] rounded-xl resize-y text-base leading-relaxed"
                      placeholder="Experienced software engineer with a track record of..."
                    />
                  </div>
                </AccordionContent>
              </AccordionItem>

              {/* Experience */}
              <AccordionItem
                value="experience"
                className="bg-card border border-border/60 rounded-2xl overflow-hidden shadow-sm"
              >
                <AccordionTrigger className="px-6 py-4 hover:no-underline hover:bg-muted/30 font-semibold text-lg">
                  Work Experience
                </AccordionTrigger>
                <AccordionContent className="px-6 pb-6 pt-2 space-y-6">
                  {expFields.map((field, index) => (
                    <Card
                      key={field.id}
                      className="p-5 relative border-border/60 rounded-xl shadow-sm bg-muted/10 group"
                    >
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="absolute right-2 top-2 text-muted-foreground opacity-0 group-hover:opacity-100 hover:text-destructive transition-opacity"
                        onClick={() => removeExp(index)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4 pr-6">
                        <div className="space-y-1.5">
                          <Label className="text-xs">Company Name</Label>
                          <Input
                            {...register(
                              `contentJson.experience.${index}.company`,
                            )}
                            className="h-9"
                            placeholder="TechCorp Inc."
                          />
                        </div>
                        <div className="space-y-1.5">
                          <Label className="text-xs">Job Title</Label>
                          <Input
                            {...register(
                              `contentJson.experience.${index}.role`,
                            )}
                            className="h-9"
                            placeholder="Senior Developer"
                          />
                        </div>
                        <div className="space-y-1.5">
                          <Label className="text-xs">Start Date</Label>
                          <Input
                            {...register(
                              `contentJson.experience.${index}.startDate`,
                            )}
                            className="h-9"
                            placeholder="Jan 2020"
                          />
                        </div>
                        <div className="space-y-1.5">
                          <Label className="text-xs">End Date</Label>
                          <Input
                            {...register(
                              `contentJson.experience.${index}.endDate`,
                            )}
                            className="h-9"
                            placeholder="Present"
                          />
                        </div>
                      </div>

                      <div className="space-y-2">
                        <div className="flex justify-between items-center">
                          <Label className="text-xs">
                            Description / Achievements
                          </Label>
                          <AiRewriteButton
                            currentText={watch(
                              `contentJson.experience.${index}.description`,
                            )}
                            context={`Role: ${watch(`contentJson.experience.${index}.role`)} at ${watch(`contentJson.experience.${index}.company`)}`}
                            onRewrite={(text) =>
                              setValue(
                                `contentJson.experience.${index}.description`,
                                text,
                                { shouldDirty: true },
                              )
                            }
                          />
                        </div>
                        <Textarea
                          {...register(
                            `contentJson.experience.${index}.description`,
                          )}
                          className="min-h-[100px] text-sm leading-relaxed"
                          placeholder="- Developed scalable microservices...&#10;- Increased revenue by 20%..."
                        />
                      </div>
                    </Card>
                  ))}
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() =>
                      appendExp({
                        company: "",
                        role: "",
                        startDate: "",
                        endDate: "",
                        description: "",
                      })
                    }
                    className="w-full border-dashed border-2 py-6 text-muted-foreground hover:text-primary hover:border-primary/50 hover:bg-primary/5 transition-all"
                  >
                    <Plus className="w-5 h-5 mr-2" /> Add Work Experience
                  </Button>
                </AccordionContent>
              </AccordionItem>

              {/* Education */}
              <AccordionItem
                value="education"
                className="bg-card border border-border/60 rounded-2xl overflow-hidden shadow-sm"
              >
                <AccordionTrigger className="px-6 py-4 hover:no-underline hover:bg-muted/30 font-semibold text-lg">
                  Education
                </AccordionTrigger>
                <AccordionContent className="px-6 pb-6 pt-2 space-y-4">
                  {eduFields.map((field, index) => (
                    <div
                      key={field.id}
                      className="relative grid grid-cols-1 md:grid-cols-2 gap-4 p-5 border border-border/60 rounded-xl bg-muted/10 group"
                    >
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="absolute right-1 top-1 text-muted-foreground opacity-0 group-hover:opacity-100 hover:text-destructive"
                        onClick={() => removeEdu(index)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                      <div className="space-y-1.5 md:col-span-2 pr-6">
                        <Label className="text-xs">School / University</Label>
                        <Input
                          {...register(`contentJson.education.${index}.school`)}
                          className="h-9"
                          placeholder="University of Science"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <Label className="text-xs">Degree / Major</Label>
                        <Input
                          {...register(`contentJson.education.${index}.degree`)}
                          className="h-9"
                          placeholder="B.S. Computer Science"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <Label className="text-xs">Dates</Label>
                        <Input
                          {...register(`contentJson.education.${index}.date`)}
                          className="h-9"
                          placeholder="2016 - 2020"
                        />
                      </div>
                    </div>
                  ))}
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() =>
                      appendEdu({ school: "", degree: "", date: "" })
                    }
                    className="w-full border-dashed border-2 py-6 text-muted-foreground hover:text-primary hover:border-primary/50 hover:bg-primary/5 transition-all"
                  >
                    <Plus className="w-5 h-5 mr-2" /> Add Education
                  </Button>
                </AccordionContent>
              </AccordionItem>

              {/* Skills */}
              <AccordionItem
                value="skills"
                className="bg-card border border-border/60 rounded-2xl overflow-hidden shadow-sm"
              >
                <AccordionTrigger className="px-6 py-4 hover:no-underline hover:bg-muted/30 font-semibold text-lg">
                  Skills
                </AccordionTrigger>
                <AccordionContent className="px-6 pb-6 pt-2">
                  <div className="space-y-2">
                    <Label className="text-muted-foreground">
                      List your core skills (comma separated)
                    </Label>
                    <Textarea
                      value={
                        Array.isArray(watch("contentJson.skills"))
                          ? (watch("contentJson.skills") as string[]).join(", ")
                          : ""
                      }
                      onChange={(e) => {
                        const skills = e.target.value
                          .split(",")
                          .map((s) => s.trim())
                          .filter(Boolean);
                        setValue("contentJson.skills", skills, {
                          shouldDirty: true,
                        });
                      }}
                      className="min-h-[80px] rounded-xl text-base"
                      placeholder="JavaScript, TypeScript, React, Node.js, Project Management"
                    />
                  </div>
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </div>

          {/* Right Sidebar - Tips/Mini Preview */}
          <div className="hidden md:block space-y-6">
            <Card className="p-5 border-border/60 shadow-sm bg-gradient-to-b from-card to-secondary/20 rounded-2xl">
              <h3 className="font-semibold text-foreground mb-2 flex items-center">
                <CheckCircle2 className="w-4 h-4 mr-2 text-primary" /> Tips for
                Success
              </h3>
              <ul className="text-sm text-muted-foreground space-y-3 mt-4">
                <li>
                  • Use strong action verbs in your experience bullet points.
                </li>
                <li>
                  • Let our AI tools optimize your summary for Applicant
                  Tracking Systems (ATS).
                </li>
                <li>• Keep it concise - 1 to 2 pages maximum.</li>
                <li>• Proofread everything before generating the final PDF.</li>
              </ul>
            </Card>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
