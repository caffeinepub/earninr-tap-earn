# Tap2Rupee

## Current State
The backend stores user profiles in a non-stable in-memory Map. Every canister upgrade (deployment) wipes all user profiles and balances to zero. This is why users see ₹0.00 after each app update.

## Requested Changes (Diff)

### Add
- Stable storage for user profiles so balances persist across deployments

### Modify
- `profiles` map must use stable variables so data survives canister upgrades

### Remove
- Non-stable in-memory profile storage

## Implementation Plan
1. Regenerate backend using stable var storage for user profiles
2. Keep all existing functions: getProfile, tap, claimAutoEarned, getLeaderboard
3. Keep same UserProfile type and game logic
