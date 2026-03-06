import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import OpenAI from "openai";

const openai = new OpenAI({
  apiKey: process.env.OPENROUTER_API_KEY,
  baseURL: process.env.OPENROUTER_BASE_URL,
});

if (!process.env.OPENROUTER_API_KEY) {
  console.error("Missing OPENROUTER_API_KEY in Replit Secrets");
}

if (!process.env.OPENROUTER_BASE_URL) {
  console.error("Missing OPENROUTER_BASE_URL in Replit Secrets");
}

if (!process.env.OPENROUTER_REWRITE_MODEL) {
  console.warn(
    "Missing OPENROUTER_REWRITE_MODEL, falling back to openrouter/free",
  );
}

export async function registerRoutes(
  httpServer: Server,
  app: Express,
): Promise<Server> {
  // -- Resumes --

  app.get(api.resumes.list.path, async (req, res) => {
    const allResumes = await storage.getResumes();
    res.json(allResumes);
  });

  app.get(api.resumes.get.path, async (req, res) => {
    const id = parseInt(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ message: "Invalid ID" });
    }
    const resume = await storage.getResume(id);
    if (!resume) {
      return res.status(404).json({ message: "Resume not found" });
    }
    res.json(resume);
  });

  app.post(api.resumes.create.path, async (req, res) => {
    try {
      const input = api.resumes.create.input.parse(req.body);
      const created = await storage.createResume(input);
      res.status(201).json(created);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      throw err;
    }
  });

  app.patch(api.resumes.update.path, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) return res.status(400).json({ message: "Invalid ID" });

      const input = api.resumes.update.input.parse(req.body);
      const updated = await storage.updateResume(id, input);

      if (!updated) {
        return res.status(404).json({ message: "Resume not found" });
      }
      res.json(updated);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      throw err;
    }
  });

  app.delete(api.resumes.delete.path, async (req, res) => {
    const id = parseInt(req.params.id);
    if (isNaN(id)) return res.status(400).json({ message: "Invalid ID" });

    await storage.deleteResume(id);
    res.status(204).send();
  });

  // -- Jobs --

  app.get(api.jobs.list.path, async (req, res) => {
    const allJobs = await storage.getJobs();
    res.json(allJobs);
  });

  app.post(api.jobs.create.path, async (req, res) => {
    try {
      const input = api.jobs.create.input.parse(req.body);
      const created = await storage.createJob(input);
      res.status(201).json(created);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      throw err;
    }
  });

  app.patch(api.jobs.update.path, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) return res.status(400).json({ message: "Invalid ID" });

      const input = api.jobs.update.input.parse(req.body);
      const updated = await storage.updateJob(id, input);

      if (!updated) {
        return res.status(404).json({ message: "Job not found" });
      }
      res.json(updated);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      throw err;
    }
  });

  app.delete(api.jobs.delete.path, async (req, res) => {
    const id = parseInt(req.params.id);
    if (isNaN(id)) return res.status(400).json({ message: "Invalid ID" });

    await storage.deleteJob(id);
    res.status(204).send();
  });

  // -- AI Features --

  app.post(api.ai.rewrite.path, async (req, res) => {
    try {
      const input = api.ai.rewrite.input.parse(req.body);

      let systemPrompt =
        "You are an expert resume writer. Rewrite the text to sound more professional and impactful. Return only the rewritten text. Do not add quotation marks, labels, bullets, markdown, or conversational text.";

      if (input.tone === "concise") {
        systemPrompt += " Make it very brief, concise, and to the point.";
      } else if (input.tone === "recruiter-friendly") {
        systemPrompt +=
          " Highlight measurable results and focus on clarity for recruiters.";
      } else if (input.tone === "ATS-friendly") {
        systemPrompt +=
          " Incorporate likely industry keywords and avoid complex formatting.";
      } else if (input.tone === "leadership-focused") {
        systemPrompt +=
          " Emphasize leadership, strategic vision, mentoring, and team impact.";
      }

      let userPrompt = `Text to rewrite: "${input.text}"`;
      if (input.context) {
        userPrompt += `\n\nContext for this text: ${input.context}`;
      }

      const response = await openai.chat.completions.create({
        model: process.env.OPENROUTER_REWRITE_MODEL || "openrouter/free",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
        temperature: 0.7,
      });

      const rewrittenText =
        response.choices[0]?.message?.content?.trim() || input.text;

      res.json({ rewrittenText });
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      console.error("AI Rewrite error:", err);
      res
        .status(500)
        .json({ message: "Internal server error during AI rewrite" });
    }
  });

  app.post(api.ai.extractJobFromEmail.path, async (req, res) => {
    try {
      const input = api.ai.extractJobFromEmail.input.parse(req.body);

      const systemPrompt = `You are a helpful assistant that extracts job application details from email content.
      Extract the following information and output ONLY valid JSON using the given schema:
      {
        "company": "Company Name",
        "role": "Job Title or Role",
        "status": "applied" | "interviewing" | "offered" | "rejected",
        "dateApplied": "YYYY-MM-DD" (if present in the email, otherwise leave empty),
        "source": "Where the email came from (e.g. LinkedIn, direct recruiter, email domain)",
        "notes": "Any other relevant details or next steps"
      }
      Do not include markdown blocks or any other text.`;

      const response = await openai.chat.completions.create({
        model: process.env.OPENROUTER_REWRITE_MODEL || "openrouter/free",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: `Email content:\n${input.emailContent}` },
        ],
        response_format: { type: "json_object" },
      });

      const extractedData = JSON.parse(
        response.choices[0]?.message?.content || "{}",
      );

      res.json(extractedData);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      console.error("AI Job Extraction error:", err);
      res
        .status(500)
        .json({ message: "Internal server error during job extraction" });
    }
  });

  // Seed Database (Basic realistic seed)
  const existingResumes = await storage.getResumes();
  if (existingResumes.length === 0) {
    await storage.createResume({
      title: "Software Engineer",
      templateId: "modern",
      contentJson: {
        personalInfo: {
          fullName: "Alex Developer",
          email: "alex@example.com",
          phone: "555-0100",
          location: "San Francisco, CA",
        },
        summary:
          "Passionate fullstack developer with 5 years of experience building scalable web applications.",
        experience: [
          {
            id: "exp-1",
            company: "Tech Corp",
            position: "Senior Engineer",
            startDate: "Jan 2020",
            endDate: "Present",
            description:
              "Led a team of 4 developers to build a real-time collaboration tool using React and Node.js.",
          },
        ],
        education: [
          {
            id: "edu-1",
            school: "University of Technology",
            degree: "BS Computer Science",
            startDate: "2015",
            endDate: "2019",
          },
        ],
        skills: ["TypeScript", "React", "Node.js", "PostgreSQL", "AWS"],
      },
    });
  }

  const existingJobs = await storage.getJobs();
  if (existingJobs.length === 0) {
    await storage.createJob({
      company: "Innovate Inc",
      role: "Frontend Developer",
      status: "interviewing",
      dateApplied: "2024-03-01",
      source: "LinkedIn",
      notes: "First round interview scheduled for next Tuesday.",
    });
    await storage.createJob({
      company: "Startup Co",
      role: "Fullstack Engineer",
      status: "applied",
      dateApplied: "2024-03-05",
      source: "Company Career Page",
      notes: "",
    });
  }

  return httpServer;
}
