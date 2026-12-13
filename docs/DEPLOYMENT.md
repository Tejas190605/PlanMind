# PlanMind V2 deployment

The existing production alias is https://plan-mind.vercel.app. GitHub and Vercel CLI authentication checks succeeded. The local checkout has no Vercel project link. The brief conditions preview and production release on the mandatory acceptance checks, which remain open.

Once those pass, link the checkout to the existing PlanMind project, deploy a branch preview, verify refreshes on Studio and comparison routes and check the serverless analysis response. Use the existing production promotion workflow. Record the previous production deployment ID before promotion so it can be restored from the Vercel deployment dashboard if needed.
