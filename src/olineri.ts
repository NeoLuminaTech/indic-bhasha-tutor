export type Target = { locale: string; text: string };
type Segment = {
  text: string;
  status: "correct" | "practice" | "incorrect" | "uncertain";
  issues: string[];
  suggestions: string[];
};
export type Assessment = Target &
  (
    | {
        available: false;
        reason:
          | "unsupported language"
          | "missing model"
          | "backend unavailable"
          | "invalid audio"
          | "insufficient confidence";
      }
    | {
        available: true;
        engine: string;
        model: string;
        score?: number;
        words?: Segment[];
        graphemes?: Segment[];
        phonemes?: Segment[];
      }
  );
export interface PronunciationService {
  availability(target: Target): Assessment;
}
export const olineri: PronunciationService = {
  availability(target) {
    return {
      ...target,
      available: false,
      reason: ["ta-IN", "te-IN", "hi-IN", "sa-IN"].includes(target.locale)
        ? "backend unavailable"
        : "unsupported language",
    };
  },
};
