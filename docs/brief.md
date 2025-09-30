# Project Brief: Split Billing Application

## Executive Summary

A dead-simple mobile web app combining receipt scanning with chat-based splitting. Users photograph receipts, get an instant equal split, then chat naturally to make adjustments: "Sarah didn't have wine" or "Split the appetizer 3 ways." No complex interfaces - just scan and chat.

## Problem Statement

**Current State:**
Manual expense splitting is tedious, error-prone, and often leads to disputes. People currently:
- Manually calculate splits using phone calculators or notes apps
- Struggle to remember who ordered what from receipts
- Face awkward conversations about who owes what
- Lose track of shared expenses over time
- Deal with math errors that create unfair distributions

**Impact of the Problem:**
- Time waste: 5-10 minutes per receipt for manual calculations
- Relationship strain: Money disputes damage friendships and team dynamics
- Financial inequity: People often over/under-pay due to calculation errors
- Poor expense tracking: Lost receipts and forgotten amounts

**Why Existing Solutions Fall Short:**
- Splitwise requires all parties to have accounts and actively participate
- Venmo groups don't handle itemized splitting
- Receipt scanning apps lack collaborative splitting features
- Manual methods are prone to human error

**Urgency:**
With increased dining out post-pandemic and remote work team gatherings, expense splitting scenarios are more frequent and complex than ever.

## Proposed Solution

**Core Concept:**
Ultra-simple "scan and chat" app that transforms receipt photos into fair splits through natural conversation. Scan receipt, add people, then just chat to make adjustments: "John didn't drink" or "Split appetizers equally."

**Key Differentiators:**
- **Conversational adjustments**: No complex UI - just chat to fix the split
- **Smart OCR + AI**: Understands receipt items and natural language modifications
- **Zero learning curve** - everyone knows how to text
- **Instant sharing** with results ready to send immediately
- **Mobile-optimized** for thumb typing while standing at restaurant tables

**Why This Will Succeed:**
- **Extreme simplicity** beats feature-rich competitors through ease of use
- **Immediate value** - solves the problem in real-time without delays
- **No commitment required** - works for one-time use without downloads or accounts
- **Removes social awkwardness** by handling math instantly and transparently

## Target Users

### Primary User Segment: Social Organizers
**Profile:** Ages 25-45, frequently coordinate group activities, comfortable with mobile technology
**Current Behavior:** Often the person who "handles the bill" and collects money from friends
**Pain Points:**
- Pressure to calculate splits quickly and accurately
- Difficulty tracking who has/hasn't paid them back
- Awkwardness of asking for money multiple times
**Goals:** Quick, fair expense resolution with minimal social friction

### Secondary User Segment: Business Teams
**Profile:** Professionals who share meals during work events, conferences, or client meetings
**Current Behavior:** Submit expense reports with receipt photos, manually allocate costs
**Pain Points:**
- Complex approval processes for shared business expenses
- Need for detailed documentation and categorization
**Goals:** Accurate expense tracking with proper documentation for reimbursement

### Secondary User Segment: Household/Roommate Groups
**Profile:** People sharing living expenses, groceries, utilities with regular splitting needs
**Current Behavior:** Keep running tabs or split bills through banking apps
**Pain Points:**
- Managing ongoing expense relationships
- Balancing different spending patterns and preferences
**Goals:** Fair long-term expense management without constant negotiation

## Goals & Success Metrics

### Business Objectives
- **User Acquisition:** 10,000 monthly active users within 6 months
- **Engagement:** Average 3 receipts processed per user per month
- **Retention:** 40% of users return within 30 days of first use
- **Growth:** 20% month-over-month user growth through organic sharing

### User Success Metrics
- **Speed:** Complete scan-to-share workflow in under 30 seconds
- **Accuracy:** 99% total amount detection, smart handling of OCR errors
- **Satisfaction:** 4.8+ rating with "easiest app ever" type feedback
- **Adoption:** 95% of users complete their first split without help

### Key Performance Indicators (KPIs)
- **OCR Success Rate:** Percentage of receipts successfully processed without manual correction
- **Split Completion Rate:** Percentage of started splits that are fully completed and shared
- **User Return Rate:** Monthly/weekly active users who process multiple receipts
- **Error Rate:** Frequency of math errors or disputes reported by users

## MVP Scope

### Core Features (Must Have)
- **One-Tap Photo Capture:** Instant camera with auto-capture when receipt is detected
- **Auto-OCR Processing:** Extract total and items automatically without user intervention
- **Quick People Entry:** Add names with large, thumb-friendly inputs (2-6 people max)
- **Smart Default Split:** Equal split by default with instant results
- **Chat Interface for Adjustments:** Natural language adjustments like "Sarah didn't have dessert" or "Split the wine between just me and John"
- **Live Split Updates:** Changes reflected instantly as you chat
- **One-Tap Share:** Single button to share results via whatever app user chooses
- **Mobile-First Design:** Works perfectly on phones, optimized for thumb typing

### Out of Scope for MVP
- User accounts or login systems
- Payment processing integration
- Receipt storage/history features
- Group management or recurring splits
- Multiple currency support
- Advanced OCR training or custom models
- Integration with expense management tools
- Offline functionality

### MVP Success Criteria
Users can scan a receipt, add people, and share results in under 30 seconds, with 95% completing the full workflow without any help or confusion on their first attempt.

## Post-MVP Vision

### Phase 2 Features
- **Optional User Accounts:** Save split history and frequent contacts
- **Payment Integration:** Connect with Venmo, Zelle, or PayPal for direct payment requests
- **Group Templates:** Save frequent splitting groups (regular friend groups, roommates)
- **Receipt Corrections:** Manual editing tools for OCR errors
- **Split Templates:** Common splitting patterns (equal, by consumption, custom percentages)

### Long-term Vision
A comprehensive expense management platform that handles recurring splits, integrates with banking/payment systems, and provides analytics on spending patterns. Potential expansion into business expense management and integration with accounting software.

### Expansion Opportunities
- **Business Edition:** Enhanced features for corporate expense management
- **International Markets:** Multi-currency support and region-specific OCR training
- **API Platform:** Allow other apps to integrate receipt splitting functionality
- **Smart Categorization:** AI-powered expense categorization and budgeting features

## Technical Considerations

### Platform Requirements
- **Target Platforms:** Progressive Web App (PWA) accessible via mobile browsers
- **Browser/OS Support:** iOS Safari 14+, Chrome 90+, Firefox 88+, Edge 90+
- **Performance Requirements:** <3 second OCR processing, instant chat responses, <1 second page loads

### Technology Preferences
- **Frontend:** React with TypeScript, Tailwind CSS for chat UI and responsive design
- **Backend:** Node.js with Express for real-time chat, Python/FastAPI for OCR + NLP processing
- **AI/NLP:** OpenAI API or local LLM for natural language split adjustments
- **Database:** PostgreSQL for structured data, Redis for chat sessions and real-time updates
- **Hosting/Infrastructure:** AWS or Vercel with WebSocket support for live chat updates

### Architecture Considerations
- **Repository Structure:** Monorepo with frontend, API, and AI processing services
- **Service Architecture:** Real-time chat service, OCR processing, NLP intent recognition
- **Integration Requirements:** OCR API + conversational AI for understanding split adjustments
- **Security/Compliance:** No chat history storage, secure receipt handling with auto-deletion

## Constraints & Assumptions

### Constraints
- **Budget:** Bootstrap/minimal initial investment - prioritize free/low-cost services
- **Timeline:** 3-4 month MVP development timeline for single developer
- **Resources:** Solo development initially, focus on simple, proven technologies
- **Technical:** Must work reliably on mobile browsers without app store deployment

### Key Assumptions
- Users are comfortable photographing receipts in public settings
- OCR accuracy will be sufficient for most restaurant/retail receipts
- Manual member entry is acceptable friction for MVP
- Most splits involve 2-6 people (design for this scale)
- Users will trust a new app with receipt data if no account is required
- Mobile web experience can compete with native apps for this use case

## Risks & Open Questions

### Key Risks
- **OCR Reliability:** Poor receipt image quality or unusual formats could frustrate users
- **Mobile UX Complexity:** Splitting interface might be too complex for small screens
- **Competition:** Established apps could add similar features quickly
- **User Adoption:** Without network effects, individual users might not see value

### Open Questions
- What's the optimal OCR service balance between cost, accuracy, and speed?
- How should we handle receipts in multiple languages or unusual formats?
- What's the best mobile UX pattern for item allocation with many people?
- Should we store receipt images temporarily or process and delete immediately?
- How do we handle edge cases like tips, taxes, discounts, and coupons?

### Areas Needing Further Research
- **Competitive Analysis:** Deep dive into Splitwise, Venmo, Tab, and similar apps
- **OCR Technology Evaluation:** Test accuracy and cost of different OCR providers
- **Mobile UX Research:** Prototype and test splitting interface designs on actual devices
- **Market Validation:** User interviews with target segments about current pain points
- **Technical Feasibility:** PWA capabilities testing across target devices and browsers

## Next Steps

### Immediate Actions
1. **Set up development environment** and choose initial tech stack
2. **Create competitive analysis** of existing expense splitting solutions
3. **Design and prototype** core mobile UI/UX flows
4. **Research and test** OCR service options with sample receipts
5. **Validate core assumptions** through user interviews with 5-10 target users
6. **Build technical proof of concept** with basic photo capture and OCR processing

### PM Handoff
This Project Brief provides the full context for Split Billing Application. Please start in 'PRD Generation Mode', review the brief thoroughly to work with the user to create the PRD section by section as the template indicates, asking for any necessary clarification or suggesting improvements.