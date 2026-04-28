import StepLayout from "./StepLayout";
import { WIZARD_STEPS } from "./stepConfig";
import step1Schema from "../schemas/step1Schema";

export default function Step1Identity() {
  return <StepLayout step={WIZARD_STEPS[0]} schema={step1Schema} />;
}
