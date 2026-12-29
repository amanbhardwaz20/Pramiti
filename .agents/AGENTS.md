# Project Directives for Pramiti AI Workspace

1. **Mandatory Mind Map Inspection**:
   - Before performing code investigation, debugging, or modifications, read [PRAMITI_MINDMAP.md](file:///d:/Pramiti/PRAMITI_MINDMAP.md) in the workspace root directory.
   - Use `PRAMITI_MINDMAP.md` to understand the multi-provider failover hierarchy, database persistence responsibility, persona system, and sanitization rules.

2. **Keep Mind Map Updated**:
   - Whenever any architectural component, persona definition, AI provider model slug, database schema, or controller flow is modified, immediately update `PRAMITI_MINDMAP.md` in the workspace root directory.

3. **Model Deprecation & Failover Rules**:
   - Primary vision/text model: `gemini-3.8-flash` (also supports Gemini 4 tiers: `gemini-4-hydrogen`, `gemini-4-neon`, `gemini-4-carbon`).
   - Never use retired model slugs (`gemini-2.0-flash`, `gemini-2.0-flash-001`, `gemini-3.6-flash`, `mixtral-8x7b-32768`).
   - Always route context payloads through `prepareMessages()` to filter error strings (`⚠️`) and strictly enforce alternating roles (`user` -> `assistant`).
