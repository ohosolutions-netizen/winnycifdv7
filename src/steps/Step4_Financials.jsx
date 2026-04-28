import StepLayout from "./StepLayout";
import { WIZARD_STEPS } from "./stepConfig";
import step4Schema from "../schemas/step4Schema";

export default function Step4Financials() {
  return <StepLayout step={WIZARD_STEPS[3]} schema={step4Schema} />;
}
