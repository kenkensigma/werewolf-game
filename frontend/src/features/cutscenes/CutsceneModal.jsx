import { HunterStickmanCutscene } from "./HunterStickmanCutscene.jsx";
import { GuardStickmanCutscene } from "./GuardStickmanCutscene.jsx";
import { SeerStickmanCutscene } from "./SeerStickmanCutscene.jsx";
import { TroublemakerStickmanCutscene } from "./TroublemakerStickmanCutscene.jsx";
import { WitchStickmanCutscene } from "./WitchStickmanCutscene.jsx";
import { CursedStickmanCutscene } from "./CursedStickmanCutscene.jsx";
import { DoppelgangerStickmanCutscene } from "./DoppelgangerStickmanCutscene.jsx";
import { MayorStickmanCutscene } from "./MayorStickmanCutscene.jsx";
import { ApprenticeStickmanCutscene } from "./ApprenticeStickmanCutscene.jsx";
import { VotingVictoryCutscene } from "./VotingVictoryCutscene.jsx";
import { WerewolfVictoryCutscene } from "./WerewolfVictoryCutscene.jsx";

export function CutsceneModal({ data, onDismiss, isReplay = false }) {
  if (!data) return null;

  const type = data.cutsceneType || data.type || (data.result ? "SEER" : "HUNTER");

  if (type === "GUARD") {
    return <GuardStickmanCutscene result={data} onDismiss={onDismiss} isReplay={isReplay} />;
  }

  if (type === "SEER") {
    return <SeerStickmanCutscene result={data} onDismiss={onDismiss} isReplay={isReplay} />;
  }

  if (type === "TROUBLEMAKER") {
    return <TroublemakerStickmanCutscene result={data} onDismiss={onDismiss} isReplay={isReplay} />;
  }

  if (type === "WITCH") {
    return <WitchStickmanCutscene result={data} onDismiss={onDismiss} isReplay={isReplay} />;
  }

  if (type === "CURSED") {
    return <CursedStickmanCutscene result={data} onDismiss={onDismiss} isReplay={isReplay} />;
  }

  if (type === "DOPPELGANGER") {
    return <DoppelgangerStickmanCutscene result={data} onDismiss={onDismiss} isReplay={isReplay} />;
  }

  if (type === "MAYOR") {
    return <MayorStickmanCutscene result={data} onDismiss={onDismiss} isReplay={isReplay} />;
  }

  if (type === "APPRENTICE_SEER" || type === "APPRENTICE") {
    return <ApprenticeStickmanCutscene result={data} onDismiss={onDismiss} isReplay={isReplay} />;
  }

  if (type === "VOTING_VICTORY" || type === "VILLAGE_VICTORY") {
    return <VotingVictoryCutscene result={data} onDismiss={onDismiss} isReplay={isReplay} />;
  }

  if (type === "WEREWOLF_VICTORY") {
    return <WerewolfVictoryCutscene result={data} onDismiss={onDismiss} isReplay={isReplay} />;
  }

  return <HunterStickmanCutscene result={data} onDismiss={onDismiss} isReplay={isReplay} />;
}
