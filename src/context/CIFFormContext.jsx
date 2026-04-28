import { createContext, useContext, useMemo, useState } from "react";

const CIFFormContext = createContext(null);

const INITIAL_FORM_DATA = {
  identity: {},
  contact: {},
  passport: {},
  financials: {},
  visitPlans: {},
  travelHistory: {},
  character: {},
};

function splitApplicantName(fullName = "") {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);

  if (parts.length === 0) {
    return {
      firstName: "",
      lastName: "",
    };
  }

  if (parts.length === 1) {
    return {
      firstName: parts[0],
      lastName: "",
    };
  }

  return {
    firstName: parts.slice(0, -1).join(" "),
    lastName: parts.at(-1),
  };
}

function createApplicant(index = 1, payload = {}) {
  const name = payload.name?.trim() || `Applicant ${index}`;
  const role = payload.role || (index === 1 ? "Primary applicant" : "Dependent");
  const parsedName = splitApplicantName(name);

  return {
    id: `applicant-${Date.now()}-${index}`,
    name,
    role,
    formData: {
      ...structuredClone(INITIAL_FORM_DATA),
      identity: {
        passportName: parsedName,
      },
    },
  };
}

export function CIFFormProvider({ children }) {
  const [applicants, setApplicants] = useState(() => {
    const firstApplicant = createApplicant(1);
    return [firstApplicant];
  });
  const [selectedApplicantId, setSelectedApplicantId] = useState(null);
  const [activeSectionKey, setActiveSectionKey] = useState("identity");
  const [submittedPayload, setSubmittedPayload] = useState(null);

  const value = useMemo(
    () => ({
      applicants,
      selectedApplicantId,
      activeSectionKey,
      submittedPayload,
      selectedApplicant: applicants.find((applicant) => applicant.id === selectedApplicantId) ?? applicants[0],
      setSelectedApplicantId,
      setActiveSectionKey,
      addApplicant: (payload) => {
        setApplicants((current) => {
          const nextApplicant = createApplicant(current.length + 1, payload);
          setSelectedApplicantId(nextApplicant.id);
          return [...current, nextApplicant];
        });
      },
      updateApplicantMeta: (applicantId, patch) => {
        const nextName = patch.name?.trim();
        const parsedName = nextName ? splitApplicantName(nextName) : null;

        setApplicants((current) =>
          current.map((applicant) =>
            applicant.id === applicantId
              ? {
                  ...applicant,
                  ...patch,
                  name: nextName ?? applicant.name,
                  formData: parsedName
                    ? {
                        ...applicant.formData,
                        identity: {
                          ...applicant.formData.identity,
                          passportName: parsedName,
                        },
                      }
                    : applicant.formData,
                }
              : applicant,
          ),
        );
      },
      updateStep: (stepKey, data, applicantId = selectedApplicantId) => {
        setApplicants((current) =>
          current.map((applicant) =>
            applicant.id === applicantId
              ? {
                  ...applicant,
                  formData: {
                    ...applicant.formData,
                    [stepKey]: {
                      ...applicant.formData[stepKey],
                      ...data,
                    },
                  },
                }
              : applicant,
          ),
        );
      },
      setSubmittedPayload,
      resetForm: () => {
        const firstApplicant = createApplicant(1);
        setApplicants([firstApplicant]);
        setSelectedApplicantId(firstApplicant.id);
        setActiveSectionKey("identity");
        setSubmittedPayload(null);
      },
    }),
    [activeSectionKey, applicants, selectedApplicantId, submittedPayload],
  );

  return <CIFFormContext.Provider value={value}>{children}</CIFFormContext.Provider>;
}

export function useCIFForm() {
  const context = useContext(CIFFormContext);

  if (!context) {
    throw new Error("useCIFForm must be used inside CIFFormProvider");
  }

  return context;
}
