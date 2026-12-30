"use client";
import { NextStudio } from "next-sanity/studio";
import { defineConfig } from "sanity";
import { structureTool } from "sanity/structure";
import { schemaTypes } from "@/sanity/schema";
import { SANITY_DATASET } from "@/lib/cms";

export default function Studio({ projectId }) {
  const config = defineConfig({
    name: "jusman-jalan-jajan",
    title: "Admin Jusman Jalan Jajan",
    projectId,
    dataset: SANITY_DATASET,
    basePath: "/admin",
    plugins: [structureTool()],
    schema: { types: schemaTypes },
  });
  return <NextStudio config={config} />;
}
