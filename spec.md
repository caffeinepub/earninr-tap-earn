# EarnINR - Tap & Earn

## Current State
New project, no existing application files.

## Requested Changes (Diff)

### Add
- One-touch tap button to earn virtual INR coins
- Live INR balance counter with animated updates
- Auto-mining / passive income system (auto-earns per second)
- Upgrade cards to boost tap value and auto-earn rate
- Animated coin/particle effects on tap
- Top earners leaderboard (simulated)
- Progress bar for auto-mining cycle
- Persistent state stored in backend canister

### Modify
N/A

### Remove
N/A

## Implementation Plan
1. Backend: Store user balance, tap value, auto-rate, upgrade levels
2. Backend: Increment balance on tap, upgrade purchase logic, auto-earn tick
3. Frontend: Full-screen dark gaming UI matching design preview
4. Frontend: Hero tap button with glow animations and floating coin effects
5. Frontend: Live balance display, progress bar, upgrade cards, leaderboard
6. Frontend: Local auto-earn tick every second that syncs to backend periodically
