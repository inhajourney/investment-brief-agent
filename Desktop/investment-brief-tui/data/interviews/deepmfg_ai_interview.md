# Founder Interview: DeepMfg AI

**Date:** 2026-04-15
**Interviewer:** Inha Seo
**Location:** Bangalore, India
**Company:** DeepMfg AI
**Sector:** AI Manufacturing
**Stage:** Seed
**Founder(s):** Arjun Mehta (CEO), Kavitha Raman (CTO)

---

## 1. Founder Background & Problem Discovery
> Did this founder experience the problem directly?

Arjun spent 6 years at Bosch's Bangalore plant as a quality engineering lead. Experienced the problem of visual defect detection firsthand — manual inspection catches only ~70% of surface defects, leading to significant rework costs. Left Bosch in 2024 after realizing existing computer vision solutions were designed for German/Japanese factories and failed on Indian shop floors (different lighting, dust levels, part variety).

Kavitha has a PhD in computer vision from IISc Bangalore. Published 4 papers on domain adaptation for industrial imaging. Built the core model architecture during her postdoc.

Strong founder-market fit. Both have deep domain experience specifically in Indian manufacturing context.

## 2. Customer & Revenue Reality
> Are customers actually paying today? Who are they?

Three paying customers:
- Tier-2 automotive parts manufacturer in Pune ($8K/month)
- Electronics assembly unit in Chennai ($5K/month)
- Precision machining workshop in Bangalore ($3K/month)

Total MRR: ~$16K. All are 3-6 month old contracts. Claim pipeline of 8 more prospects with LOIs.

Customer acquisition is primarily through Arjun's Bosch network. One customer came through a NASSCOM event.

Revenue is real but concentration risk is high — top customer is 50% of revenue.

## 3. Business Model & Local Market Fit
> Does the business model work within this country's regulatory and infrastructure constraints?

SaaS model with on-premise edge deployment. Charges per camera station per month ($1-3K depending on complexity). Hardware (cameras + edge compute box) is sold at cost (~$2K per station).

Key model-market observations:
- Indian manufacturers are extremely price sensitive. Current pricing is 1/10th of comparable Cognex solutions.
- Factories often have unreliable internet. On-premise edge deployment is not optional, it's the only viable architecture.
- Data ownership is a concern for defense-adjacent manufacturers. Keeping data on-site is a selling point.
- Government "Make in India" push is creating budget for factory modernization in many mid-tier companies.

Regulatory environment is favorable — no specific AI regulation for manufacturing. BIS standards for quality inspection are actually a tailwind (pushes companies toward automated inspection).

## 4. Honest Concerns
> What is the founder genuinely worried about vs. what they say in the deck?

Deck says: "10x better defect detection than manual inspection"
Reality: Currently showing 85-90% detection rate. Better than manual (70%) but not yet competitive with top-tier industrial vision systems (95%+). Improvement requires more training data from diverse factory environments.

Genuine worries:
1. **Talent retention**: ML engineers in Bangalore have many options. Already lost one engineer to Google.
2. **Long sales cycles**: Indian manufacturers take 3-6 months to approve new vendors. Cash runway concern.
3. **Scaling beyond automotive**: Current models are trained on automotive parts. Moving to other verticals requires significant retraining.

Arjun was candid about these — did not try to hide them. Good sign.

## 5. Team & Execution
> Team composition, technical depth, hiring plans

8 people total: 2 founders, 3 ML engineers, 1 embedded systems engineer, 1 sales, 1 operations.

CTO Kavitha is the technical moat. Her domain adaptation approach means the model needs ~100 images to adapt to a new part type vs. 10,000 for competitors. This is a real technical advantage.

Hiring plan: 2 more ML engineers and 1 field engineer in next 6 months. Targeting IISc and IIT graduates.

## 6. Competitive Landscape (Founder's View)
> Who else is building in this space? How do they differentiate?

- **Cognex / Keyence**: Global leaders, but pricing is 10x and solutions require dedicated integration teams. Not targeting Indian mid-market.
- **Qualitas (India)**: Closest local competitor. More mature but focused on pharma/FMCG. Not strong in automotive.
- **SixthSense AI (India)**: Early stage, more focused on process optimization than defect detection.

DeepMfg's differentiation: Price point + edge deployment + rapid model adaptation. They can deploy at a new customer in 2 weeks vs. 3 months for Cognex.

## 7. Additional Notes
> Anything else notable from the conversation

Factory visit arranged for next week. Will observe the system operating on the Pune customer's shop floor.

The founders have a clear 18-month plan: reach 15 customers and $50K MRR to raise Series A. Seems grounded.

Interesting signal: two Japanese automotive OEMs with India operations have expressed interest. If they convert, it validates the thesis that India is becoming the testing ground for manufacturing AI before it goes to other emerging markets.
