import Map "mo:core/Map";
import Nat "mo:core/Nat";
import Principal "mo:core/Principal";
import Runtime "mo:core/Runtime";
import Time "mo:core/Time";
import Order "mo:core/Order";
import Array "mo:core/Array";
import Int "mo:core/Int";
import Iter "mo:core/Iter";

actor {
  type UserProfile = {
    balance : Nat;
    autoMinerLevel : Nat;
    tapMultiplierLevel : Nat;
    collectorLevel : Nat;
    lastClaimed : Time.Time;
  };

  module UserProfile {
    public func compare(profile1 : UserProfile, profile2 : UserProfile) : Order.Order {
      Nat.compare(profile2.balance, profile1.balance);
    };
  };

  let profiles = Map.empty<Principal, UserProfile>();

  func getOrCreateProfileInternal(user : Principal) : UserProfile {
    switch (profiles.get(user)) {
      case (null) {
        let newProfile : UserProfile = {
          balance = 0;
          autoMinerLevel = 1;
          tapMultiplierLevel = 1;
          collectorLevel = 1;
          lastClaimed = Time.now();
        };
        profiles.add(user, newProfile);
        newProfile;
      };
      case (?profile) { profile };
    };
  };

  public query ({ caller }) func getProfile() : async UserProfile {
    getOrCreateProfileInternal(caller);
  };

  public shared ({ caller }) func tap() : async Nat {
    if (caller.isAnonymous()) {
      Runtime.trap("Anonymous user cannot play the game");
    };
    let profile = getOrCreateProfileInternal(caller);
    let tapValue = profile.tapMultiplierLevel * 1_000_000;
    let updatedProfile : UserProfile = {
      balance = profile.balance + tapValue;
      autoMinerLevel = profile.autoMinerLevel;
      tapMultiplierLevel = profile.tapMultiplierLevel;
      collectorLevel = profile.collectorLevel;
      lastClaimed = profile.lastClaimed;
    };
    profiles.add(caller, updatedProfile);
    tapValue;
  };

  public shared ({ caller }) func claimAutoEarned() : async Nat {
    if (caller.isAnonymous()) {
      Runtime.trap("Anonymous user cannot claim auto-earned rewards");
    };
    let profile = getOrCreateProfileInternal(caller);
    let now = Time.now();
    let incomePerSecond = profile.autoMinerLevel * 1_000_000;
    let timeDiffSec = Int.abs(now - profile.lastClaimed) / 1_000_000_000;
    let earnings = timeDiffSec * incomePerSecond;

    let updatedProfile : UserProfile = {
      balance = profile.balance + earnings;
      autoMinerLevel = profile.autoMinerLevel;
      tapMultiplierLevel = profile.tapMultiplierLevel;
      collectorLevel = profile.collectorLevel;
      lastClaimed = now;
    };
    profiles.add(caller, updatedProfile);
    earnings;
  };

  public query ({ caller }) func getLeaderboard() : async [UserProfile] {
    let profileArray = profiles.values().toArray();
    let sortedProfiles = profileArray.sort();
    let toNat = func(i : Int) : Nat { i.toNat() };
    let limit = Int.min(10, sortedProfiles.size());
    let topImmutable = sortedProfiles.sliceToArray(0, limit);
    let top = toNat(limit);
    topImmutable.sliceToArray(0, toNat(top));
  };
};
