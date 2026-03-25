# Tap2Rupee

## Current State
WithdrawalSection.tsx shows a standard bank withdrawal form with 3–5 business day processing time in the success message. No RBI approval badge or instant withdrawal branding.

## Requested Changes (Diff)

### Add
- "RBI Bank Approved" badge/banner near the withdrawal section heading
- "Instant Withdrawal" label/indicator showing fast processing
- Success message updated to reflect instant processing (not 3–5 business days)
- Visual trust signal: small RBI approval seal / badge with a lightning bolt or checkmark

### Modify
- Withdrawal section heading area: add RBI Bank Approved trust badge
- Success state message: change "within 3–5 business days" to "Instant withdrawal – funds will be credited within minutes"
- Submit button label: change to "Instant Withdraw" to reinforce the branding
- History entries: show status as "Approved" or "Processing" with instant badge instead of just "Pending"

### Remove
- Nothing removed

## Implementation Plan
1. Update WithdrawalSection.tsx heading area to include RBI Bank Approved badge (green/gold badge with shield or bank icon + "RBI Approved" text)
2. Add "Instant" tag near the available balance or submit button using Zap icon
3. Update success message copy to mention instant transfer
4. Update submit button label to "Instant Withdraw"
5. Update withdrawal history status badge to show "Approved" in gold/green
