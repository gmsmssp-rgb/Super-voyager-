export type PageId =
  | 'home'
  | 'overview'
  | 'motivation'
  | 'architecture'
  | 'payload'
  | 'trajectory'
  | 'operations'
  | 'communications'
  | 'cost'
  | 'roadmap'
  | 'risk'
  | 'documentation'
  | 'about'
  | 'explorer'
  | 'phenomena'
  | 'distance'
  | 'journey';

export type DomainId = 'TP' | 'MAG' | 'EPCR' | 'DUST' | 'NA' | 'PW';

export type ExplorerMode =
  | 'full'
  | 'mothercraft'
  | 'probe'
  | 'payload'
  | 'architecture'
  | 'exploded';

export type CameraPreset = 'iso' | 'front' | 'side' | 'top' | 'rear';

export type AudioMode = 'silent' | 'ambient' | 'immersive';

export type SpacecraftCraftId =
  | 'MC-00'
  | 'P-01'
  | 'P-02'
  | 'P-03'
  | 'P-04'
  | 'P-05'
  | 'P-06';

export interface SpacecraftSubsystemSpec {
  id: string;
  craftId: 'MC-00' | 'PROBE';
  name: string;
  shortTag: string;
  functionSummary: string;
  missionImportance: string;
  documentedSpecs: string[];
  conceptualNotes: string;
  relatedPage: PageId;
  relatedPageLabel: string;
  relatedDocCode: string;
  focusOffset: [number, number, number];
}

export interface InstrumentExplorerEntry {
  id: string;
  domainId?: DomainId;
  name: string;
  domainLabel: string;
  measurementObjective: string;
  operatingPrinciple: string;
  scientificContribution: string;
  associatedCrafts: SpacecraftCraftId[];
  archiveReference: string;
  confirmedPrinciple: string;
  proposedDesign: string;
}

export interface ExplorerContextState {
  selectedCraft: SpacecraftCraftId;
  selectedSubsystemId: string | null;
  explorationMode: ExplorerMode;
  comparedProbes?: [string, string];
  selectedInstrumentId?: string;
  selectedInstrumentName?: string;
}

export type PhenomenonModuleId = 'TP' | 'MAG' | 'EPCR' | 'DUST' | 'NA' | 'PW';

export interface PhenomenaContextState {
  activeModule: PhenomenonModuleId;
  moduleTitle: string;
  parametersSummary: string;
  derivedReadout: string;
  audienceLevel: 'technical' | 'beginner';
}

export interface DistanceContextState {
  selectedAnchorName: string;
  viewScaleAu: number;
  calcDistanceAu: number;
  benchmarkYears: number;
  requiredSpeedKmS: number;
  hypotheticalVelocityKmS: number;
  timelineYear: number;
  timelineDistanceAu: number;
}

export interface JourneyContextState {
  activeSceneNumber: number;
  sceneTitle: string;
  currentTimeSec: number;
  totalDurationSec: number;
  selectedProbeId: string | null;
  isPlaying?: boolean;
  playbackRate?: number;
}

export interface PayloadContextState {
  selectedDomainId: DomainId;
  domainCode: string;
  domainName: string;
  assignedProbes: string[];
  scientificPurpose: string;
  candidateInstruments: string[];
  massAllocation: string;
  powerAllocation: string;
}

export interface NavItem {
  id: PageId;
  label: string;
  shortLabel: string;
  group: 'mission' | 'systems' | 'programme' | 'reference';
  summary: string;
}

export interface ScientificDomain {
  id: DomainId;
  code: string;
  name: string;
  shortName: string;
  probes: string[];
  scientificPurpose: string;
  measurementObjectives: string[];
  physicalQuantities: string[];
  candidateInstruments: string[];
  engineeringChallenges: string[];
  calibrationRequirements: string[];
  technologicalHeritage: string[];
  developmentConsiderations: string;
  preliminaryMassKg: string;
  preliminaryPowerW: string;
}

export interface ProbeSpec {
  id: string;
  name: string;
  domains: [DomainId, DomainId, DomainId];
  domainNames: [string, string, string];
  adjacentOverlapLeft: { probeId: string; shared: [DomainId, DomainId] };
  adjacentOverlapRight: { probeId: string; shared: [DomainId, DomainId] };
  roleSummary: string;
  puiCandidate: boolean;
  angleDeg: number;
}

export interface PropulsionOption {
  id: string;
  name: string;
  maturity: string;
  cruiseRegime: string;
  advantages: string[];
  limitations: string[];
  verdict: string;
}

export interface CostCategory {
  id: string;
  category: string;
  scope: string;
  status: 'Planning Target Included' | 'Unresolved — Not Yet Estimated';
  estimateLabel: string;
  notes: string;
}

export interface FeasibilityRow {
  dimension: string;
  rating: string;
  keyDriver: string;
  primaryBlocker: string;
}

export interface RoadmapPhase {
  phaseNumber: number;
  title: string;
  baselineRef: string;
  objective: string;
  deliverables: string[];
  decisionGate: string;
  statusNote: string;
}

export interface RiskItem {
  id: string;
  category: string;
  title: string;
  description: string;
  consequences: string;
  mitigation: string;
  assessmentStatus: string;
}

export interface UnresolvedQuestion {
  code: string;
  topic: string;
  question: string;
  blockingImpact: string;
}

export interface ResearchDocumentEntry {
  id: string;
  category: 'Mission Documents' | 'Engineering Documents' | 'Programme Documents';
  docCode: string;
  title: string;
  date: string;
  pageCount: string;
  summary: string;
  pdfPath: string | null;
  fileName: string | null;
}

export interface ReferenceEntry {
  id: string;
  citationKey: string;
  title: string;
  source: string;
  year: string;
  relevance: string;
}
