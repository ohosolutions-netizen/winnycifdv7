import StepLayout from "./StepLayout";
import { WIZARD_STEPS } from "./stepConfig";
import step6Schema from "../schemas/step6Schema";

export default function Step6TravelHistory() {
  return <StepLayout step={WIZARD_STEPS[5]} schema={step6Schema} />;
}
