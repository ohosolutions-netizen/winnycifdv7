import metadata from "../data/UK_CIF_Forms_Metadata.json";
import { COUNTRIES } from "../lib/countries";
import { getValue } from "../lib/utils";

const YES = "Yes";
const NO = "No";

const FORM_SECTION_CACHE = new Map();

const DEFAULT_NAME_SUBFIELDS = [
  { is_hidden: true, column_name: "prefix", display_name: "Prefix", link_name: "prefix" },
  {
    is_hidden: false,
    column_name: "first_name",
    display_name: "First Name/Surname/Family Name",
    link_name: "first_name",
  },
  {
    is_hidden: false,
    column_name: "last_name",
    display_name: "Last Name/Given Name",
    link_name: "last_name",
  },
  { is_hidden: true, column_name: "suffix", display_name: "Suffix", link_name: "suffix" },
];

const DEFAULT_ADDRESS_SUBFIELDS = [
  {
    is_hidden: false,
    column_name: "address_line_1",
    display_name: "Apartment / Building / Street",
    link_name: "address_line_1",
  },
  {
    is_hidden: false,
    column_name: "address_line_2",
    display_name: "Area / Landmark",
    link_name: "address_line_2",
  },
  {
    is_hidden: false,
    column_name: "district_city",
    display_name: "City / District",
    link_name: "district_city",
  },
  {
    is_hidden: false,
    column_name: "state_province",
    display_name: "State / Province",
    link_name: "state_province",
  },
  {
    is_hidden: false,
    column_name: "postal_code",
    display_name: "Postal Code",
    link_name: "postal_Code",
  },
  { is_hidden: false, column_name: "country", display_name: "Country", link_name: "country" },
  { is_hidden: true, column_name: "latitude", display_name: "latitude", link_name: "latitude" },
  {
    is_hidden: true,
    column_name: "longitude",
    display_name: "longitude",
    link_name: "longitude",
  },
];

const getSectionPath = (formName, linkName) => `${formName}.${linkName}`;
const getFieldPath = (formName, linkName) => `${formName}.${linkName}`;

function getSection(formName, sectionLinkName) {
  const cacheKey = `${formName}:${sectionLinkName}`;
  if (FORM_SECTION_CACHE.has(cacheKey)) {
    return FORM_SECTION_CACHE.get(cacheKey);
  }

  const meta = metadata.forms[formName]?.meta ?? {};
  const sections = meta.sections_summary ?? meta.field_layout ?? [];
  const section = sections.find((item) => item.link_name === sectionLinkName);
  FORM_SECTION_CACHE.set(cacheKey, section);
  return section;
}

function normalizeChoices(field) {
  if (Array.isArray(field.choices)) {
    return field.choices.map((choice) =>
      typeof choice === "string" ? choice : choice.value ?? choice.key ?? "",
    );
  }

  if (field.choices === "See shared country_list") {
    return COUNTRIES;
  }

  return [];
}

function mapFieldType(type) {
  switch (type) {
    case "Single Line":
    case 1:
      return "text";
    case "Multi Line":
    case 2:
      return "textarea";
    case "Email":
    case 3:
      return "email";
    case "Number":
    case 5:
      return "number";
    case "Date":
    case 10:
      return "date";
    case "Dropdown":
    case 12:
      return "select";
    case "Radio":
    case 13:
      return "radio";
    case 16:
      return "boolean";
    case 21:
    case "Subform":
      return "array";
    case 24:
      return "info";
    case "Phone":
    case 27:
      return "phone";
    case 29:
    case "Name":
      return "name";
    case 30:
    case "Address":
      return "address";
    default:
      return "text";
  }
}

function getMainVisitReason(values) {
  return (
    getValue(values, "UK_CIF_1.What_is_the_main_reason_for_your_visit_to_the_UK") ??
    getValue(values, "UK_CIF_2.What_is_the_main_reason_for_your_visit_to_the_UK1")
  );
}

function inCheckbox(values, path, expected) {
  const current = getValue(values, path);
  return Array.isArray(current) && current.includes(expected);
}

const FIELD_OVERRIDES = {
  "UK_CIF_1::Contact_details_Personal_Information::Do_you_have_an_email_address": {
    visibleWhen: (scope, root) =>
      getValue(root, "UK_CIF_1.Who_does_this_email_address_belong_to") === "Some one else",
    required: (scope, root) =>
      getValue(root, "UK_CIF_1.Who_does_this_email_address_belong_to") === "Some one else",
  },
  "UK_CIF_1::Contact_details_Personal_Information::Provide_your_own_email_address": {
    visibleWhen: (scope, root) =>
      getValue(root, "UK_CIF_1.Who_does_this_email_address_belong_to") === "Some one else" &&
      getValue(root, "UK_CIF_1.Do_you_have_an_email_address") === YES,
    required: (scope, root) =>
      getValue(root, "UK_CIF_1.Who_does_this_email_address_belong_to") === "Some one else" &&
      getValue(root, "UK_CIF_1.Do_you_have_an_email_address") === YES,
  },
  "UK_CIF_1::Applicant_s_personal_information::Your_other_name": {
    visibleWhen: (scope, root) =>
      getValue(root, "UK_CIF_1.Are_you_now_or_have_you_ever_been_known_by_another_name") === YES,
    required: (scope, root) =>
      getValue(root, "UK_CIF_1.Are_you_now_or_have_you_ever_been_known_by_another_name") === YES,
  },
  "UK_CIF_1::Applicant_s_personal_information::Give_more_details_about_your_living_situation_such_as_who_you_live_with_and_who_owns_the_property":
    {
      visibleWhen: (scope, root) =>
        getValue(root, "UK_CIF_1.What_is_the_ownership_status_of_your_home") === "Other",
      required: (scope, root) =>
        getValue(root, "UK_CIF_1.What_is_the_ownership_status_of_your_home") === "Other",
    },
  "UK_CIF_1::Applicant_s_personal_information::Correspondence_Address": {
    visibleWhen: (scope, root) =>
      getValue(root, "UK_CIF_1.Is_this_address_also_your_correspondence_address") === NO,
    required: (scope, root) =>
      getValue(root, "UK_CIF_1.Is_this_address_also_your_correspondence_address") === NO,
  },
  "UK_CIF_1::Do_you_currently_hold_or_have_you_ever_held_any_other_nationality_or_citizenship::Country_of_other_Nationality":
    {
      visibleWhen: (scope, root) =>
        getValue(
          root,
          "UK_CIF_1.Do_you_currently_hold_or_have_you_ever_held_any_other_nationality_or_citizenship2",
        ) === YES,
      required: (scope, root) =>
        getValue(
          root,
          "UK_CIF_1.Do_you_currently_hold_or_have_you_ever_held_any_other_nationality_or_citizenship2",
        ) === YES,
    },
  "UK_CIF_1::Do_you_currently_hold_or_have_you_ever_held_any_other_nationality_or_citizenship::Provide_date_since_when_you_hold_this_nationality":
    {
      visibleWhen: (scope, root) =>
        getValue(
          root,
          "UK_CIF_1.Do_you_currently_hold_or_have_you_ever_held_any_other_nationality_or_citizenship2",
        ) === YES,
      required: (scope, root) =>
        getValue(
          root,
          "UK_CIF_1.Do_you_currently_hold_or_have_you_ever_held_any_other_nationality_or_citizenship2",
        ) === YES,
    },
  "UK_CIF_1::Do_you_currently_hold_or_have_you_ever_held_any_other_nationality_or_citizenship::Do_you_still_hold_this_nationality_or_citizenship":
    {
      visibleWhen: (scope, root) =>
        getValue(
          root,
          "UK_CIF_1.Do_you_currently_hold_or_have_you_ever_held_any_other_nationality_or_citizenship2",
        ) === YES,
      required: (scope, root) =>
        getValue(
          root,
          "UK_CIF_1.Do_you_currently_hold_or_have_you_ever_held_any_other_nationality_or_citizenship2",
        ) === YES,
    },
  "UK_CIF_1::Do_you_currently_hold_or_have_you_ever_held_any_other_nationality_or_citizenship::Till_which_date_you_held_this_nationality":
    {
      visibleWhen: (scope, root) =>
        getValue(
          root,
          "UK_CIF_1.Do_you_currently_hold_or_have_you_ever_held_any_other_nationality_or_citizenship2",
        ) === YES &&
        getValue(root, "UK_CIF_1.Do_you_still_hold_this_nationality_or_citizenship") === NO,
      required: (scope, root) =>
        getValue(
          root,
          "UK_CIF_1.Do_you_currently_hold_or_have_you_ever_held_any_other_nationality_or_citizenship2",
        ) === YES &&
        getValue(root, "UK_CIF_1.Do_you_still_hold_this_nationality_or_citizenship") === NO,
    },
  "UK_CIF_1::Do_you_currently_hold_or_have_you_ever_held_any_other_nationality_or_citizenship::Can_you_provide_a_valid_passport_for_your_other_nationality":
    {
      visibleWhen: (scope, root) =>
        getValue(
          root,
          "UK_CIF_1.Do_you_currently_hold_or_have_you_ever_held_any_other_nationality_or_citizenship2",
        ) === YES,
      required: (scope, root) =>
        getValue(
          root,
          "UK_CIF_1.Do_you_currently_hold_or_have_you_ever_held_any_other_nationality_or_citizenship2",
        ) === YES,
    },
  "UK_CIF_1::Do_you_currently_hold_or_have_you_ever_held_any_other_nationality_or_citizenship::Passport_number_Other_nationality":
    {
      visibleWhen: (scope, root) =>
        getValue(root, "UK_CIF_1.Can_you_provide_a_valid_passport_for_your_other_nationality") ===
        YES,
      required: (scope, root) =>
        getValue(root, "UK_CIF_1.Can_you_provide_a_valid_passport_for_your_other_nationality") ===
        YES,
    },
  "UK_CIF_1::Do_you_currently_hold_or_have_you_ever_held_any_other_nationality_or_citizenship::Issuing_authority_Other_nationality":
    {
      visibleWhen: (scope, root) =>
        getValue(root, "UK_CIF_1.Can_you_provide_a_valid_passport_for_your_other_nationality") ===
        YES,
      required: (scope, root) =>
        getValue(root, "UK_CIF_1.Can_you_provide_a_valid_passport_for_your_other_nationality") ===
        YES,
    },
  "UK_CIF_1::Do_you_currently_hold_or_have_you_ever_held_any_other_nationality_or_citizenship::Passport_issue_date_Other_nationality":
    {
      visibleWhen: (scope, root) =>
        getValue(root, "UK_CIF_1.Can_you_provide_a_valid_passport_for_your_other_nationality") ===
        YES,
      required: (scope, root) =>
        getValue(root, "UK_CIF_1.Can_you_provide_a_valid_passport_for_your_other_nationality") ===
        YES,
    },
  "UK_CIF_1::Do_you_currently_hold_or_have_you_ever_held_any_other_nationality_or_citizenship::Passport_expiry_date_Other_nationality":
    {
      visibleWhen: (scope, root) =>
        getValue(root, "UK_CIF_1.Can_you_provide_a_valid_passport_for_your_other_nationality") ===
        YES,
      required: (scope, root) =>
        getValue(root, "UK_CIF_1.Can_you_provide_a_valid_passport_for_your_other_nationality") ===
        YES,
    },
  "UK_CIF_3::Section2::Date_of_visa_issue": {
    visibleWhen: (scope, root) =>
      getValue(root, "UK_CIF_3.Have_you_been_issued_with_a_UK_visa_in_the_past_10_years") === YES,
    required: (scope, root) =>
      getValue(root, "UK_CIF_3.Have_you_been_issued_with_a_UK_visa_in_the_past_10_years") === YES,
  },
  "UK_CIF_3::Section2::Date_of_application": {
    visibleWhen: (scope, root) =>
      getValue(root, "UK_CIF_3.Have_you_applied_for_leave_to_remain_in_the_UK_in_the_past_10_years") ===
      YES,
    required: (scope, root) =>
      getValue(root, "UK_CIF_3.Have_you_applied_for_leave_to_remain_in_the_UK_in_the_past_10_years") ===
      YES,
  },
  "UK_CIF_3::Section2::What_was_the_result_of_your_application": {
    visibleWhen: (scope, root) =>
      getValue(root, "UK_CIF_3.Have_you_applied_for_leave_to_remain_in_the_UK_in_the_past_10_years") ===
      YES,
    required: (scope, root) =>
      getValue(root, "UK_CIF_3.Have_you_applied_for_leave_to_remain_in_the_UK_in_the_past_10_years") ===
      YES,
  },
  "UK_CIF_1::Employment_details::Employer_s_name": {
    visibleWhen: (scope, root) =>
      inCheckbox(root, "UK_CIF_1.What_is_your_employment_status", "Employed"),
    required: (scope, root) =>
      inCheckbox(root, "UK_CIF_1.What_is_your_employment_status", "Employed"),
  },
  "UK_CIF_1::Employment_details::Employer_s_address": {
    visibleWhen: (scope, root) =>
      inCheckbox(root, "UK_CIF_1.What_is_your_employment_status", "Employed"),
    required: (scope, root) =>
      inCheckbox(root, "UK_CIF_1.What_is_your_employment_status", "Employed"),
  },
  "UK_CIF_1::Employment_details::Employer_s_telephone_number": {
    visibleWhen: (scope, root) =>
      inCheckbox(root, "UK_CIF_1.What_is_your_employment_status", "Employed"),
  },
  "UK_CIF_1::Employment_details::Date_you_started_working": {
    visibleWhen: (scope, root) =>
      inCheckbox(root, "UK_CIF_1.What_is_your_employment_status", "Employed"),
  },
  "UK_CIF_1::Employment_details::Your_job_title": {
    visibleWhen: (scope, root) =>
      inCheckbox(root, "UK_CIF_1.What_is_your_employment_status", "Employed"),
  },
  "UK_CIF_1::Employment_details::How_much_do_you_earn_each_month_after_tax": {
    visibleWhen: (scope, root) =>
      inCheckbox(root, "UK_CIF_1.What_is_your_employment_status", "Employed"),
  },
  "UK_CIF_1::Employment_details::Amount_earning_Employed": {
    visibleWhen: (scope, root) =>
      inCheckbox(root, "UK_CIF_1.What_is_your_employment_status", "Employed"),
  },
  "UK_CIF_1::Employment_details::Describe_your_job": {
    visibleWhen: (scope, root) =>
      inCheckbox(root, "UK_CIF_1.What_is_your_employment_status", "Employed"),
  },
  "UK_CIF_1::Applicant_s_self_employment_details::What_is_your_job": {
    visibleWhen: (scope, root) =>
      inCheckbox(root, "UK_CIF_1.What_is_your_employment_status", "Self-Employed"),
    required: (scope, root) =>
      inCheckbox(root, "UK_CIF_1.What_is_your_employment_status", "Self-Employed"),
  },
  "UK_CIF_1::Applicant_s_self_employment_details::How_much_do_you_earn_from_this_job_in_a_year": {
    visibleWhen: (scope, root) =>
      inCheckbox(root, "UK_CIF_1.What_is_your_employment_status", "Self-Employed"),
  },
  "UK_CIF_1::Applicant_s_self_employment_details::Amount_earning_Self_Employed": {
    visibleWhen: (scope, root) =>
      inCheckbox(root, "UK_CIF_1.What_is_your_employment_status", "Self-Employed"),
  },
  "UK_CIF_1::Income_and_savings::Please_choose_appropriate_option_for_you_from_below": {
    visibleWhen: (scope, root) =>
      getValue(root, "UK_CIF_1.Do_you_have_another_income_or_any_savings") === YES,
    required: (scope, root) =>
      getValue(root, "UK_CIF_1.Do_you_have_another_income_or_any_savings") === YES,
  },
  "UK_CIF_1::Income_and_savings::What_kind_of_regular_additional_income_do_you_have": {
    visibleWhen: (scope, root) =>
      inCheckbox(
        root,
        "UK_CIF_1.Please_choose_appropriate_option_for_you_from_below",
        "Other regular additional income",
      ),
    required: (scope, root) =>
      inCheckbox(
        root,
        "UK_CIF_1.Please_choose_appropriate_option_for_you_from_below",
        "Other regular additional income",
      ),
  },
  "UK_CIF_1::Income_and_savings::Total_amount_of_regular_additional_income_that_you_get_in_a_year":
    {
      visibleWhen: (scope, root) =>
        inCheckbox(
          root,
          "UK_CIF_1.Please_choose_appropriate_option_for_you_from_below",
          "Other regular additional income",
        ),
    },
  "UK_CIF_1::Income_and_savings::Your_total_additional_income": {
    visibleWhen: (scope, root) =>
      inCheckbox(
        root,
        "UK_CIF_1.Please_choose_appropriate_option_for_you_from_below",
        "Other regular additional income",
      ),
  },
  "UK_CIF_1::Income_and_savings::How_much_money_do_you_have_in_savings_in_GBP": {
    visibleWhen: (scope, root) =>
      inCheckbox(root, "UK_CIF_1.Please_choose_appropriate_option_for_you_from_below", "Savings"),
  },
  "UK_CIF_1::Visit_details::Who_is_paying_towards_the_cost_of_your_visit": {
    visibleWhen: (scope, root) =>
      getValue(root, "UK_CIF_1.Will_anyone_be_paying_towards_the_cost_of_your_visit") === YES,
  },
  "UK_CIF_1::Visit_details::Name_of_the_person_entity_who_is_paying_cost_for_your_visit": {
    visibleWhen: (scope, root) =>
      getValue(root, "UK_CIF_1.Will_anyone_be_paying_towards_the_cost_of_your_visit") === YES,
  },
  "UK_CIF_1::Visit_details::Address_of_the_person_entity_who_is_paying_cost_for_your_visit": {
    visibleWhen: (scope, root) =>
      getValue(root, "UK_CIF_1.Will_anyone_be_paying_towards_the_cost_of_your_visit") === YES,
  },
  "UK_CIF_1::Visit_details::How_much_money_will_they_be_paying_towards_your_visit": {
    visibleWhen: (scope, root) =>
      getValue(root, "UK_CIF_1.Will_anyone_be_paying_towards_the_cost_of_your_visit") === YES,
  },
  "UK_CIF_1::Visit_details::Amount_they_pay_for_your_visit": {
    visibleWhen: (scope, root) =>
      getValue(root, "UK_CIF_1.Will_anyone_be_paying_towards_the_cost_of_your_visit") === YES,
  },
  "UK_CIF_1::Visit_details::Why_are_they_helping_to_pay_for_your_visit": {
    visibleWhen: (scope, root) =>
      getValue(root, "UK_CIF_1.Will_anyone_be_paying_towards_the_cost_of_your_visit") === YES,
  },
  "UK_CIF_1::Visit_details::Will_anyone_other_be_paying_towards_the_cost_of_your_visit_2nd_Person":
    {
      visibleWhen: (scope, root) =>
        getValue(root, "UK_CIF_1.Will_anyone_be_paying_towards_the_cost_of_your_visit") === YES,
    },
  "UK_CIF_1::Visit_details::Who_is_paying_towards_the_cost_of_your_visit_2nd_Person": {
    visibleWhen: (scope, root) =>
      getValue(
        root,
        "UK_CIF_1.Will_anyone_other_be_paying_towards_the_cost_of_your_visit_2nd_Person",
      ) === YES,
  },
  "UK_CIF_1::Visit_details::Name_of_the_person_entity_who_is_paying_cost_for_your_visit1": {
    visibleWhen: (scope, root) =>
      getValue(
        root,
        "UK_CIF_1.Will_anyone_other_be_paying_towards_the_cost_of_your_visit_2nd_Person",
      ) === YES,
  },
  "UK_CIF_1::Visit_details::Amount_the_second_person_will_pay_for_your_visit": {
    visibleWhen: (scope, root) =>
      getValue(
        root,
        "UK_CIF_1.Will_anyone_other_be_paying_towards_the_cost_of_your_visit_2nd_Person",
      ) === YES,
  },
  "UK_CIF_1::Visit_details::Why_are_they_helping_to_pay_for_your_visit_2nd_Person": {
    visibleWhen: (scope, root) =>
      getValue(
        root,
        "UK_CIF_1.Will_anyone_other_be_paying_towards_the_cost_of_your_visit_2nd_Person",
      ) === YES,
  },
  "UK_CIF_1::Visit_details::Which_language_would_you_prefer_to_use": {
    visibleWhen: (scope, root) =>
      getValue(
        root,
        "UK_CIF_1.UK_officials_may_have_to_talk_to_you_about_your_application_Which_language_would_you_prefer_to_use",
      ) === "Other",
    required: (scope, root) =>
      getValue(
        root,
        "UK_CIF_1.UK_officials_may_have_to_talk_to_you_about_your_application_Which_language_would_you_prefer_to_use",
      ) === "Other",
  },
  "UK_CIF_2::Visit_purpose::What_is_the_main_reason_for_your_holiday_visit_to_the_UK": {
    visibleWhen: (scope, root) =>
      getMainVisitReason(root) === "Tourism (including visiting family and friends)",
  },
  "UK_CIF_2::Visit_purpose::What_is_the_main_reason_for_your_business_visit_to_the_UK": {
    visibleWhen: (scope, root) =>
      getMainVisitReason(root) === "Business (including sports and entertainment)",
  },
  "UK_CIF_2::Visit_purpose::What_business_will_you_be_doing_in_the_UK": {
    visibleWhen: (scope, root) =>
      getMainVisitReason(root) === "Business (including sports and entertainment)",
  },
  "UK_CIF_2::Visit_purpose::Who_will_pay_you_for_this_paid_engagement": {
    visibleWhen: (scope, root) =>
      getValue(root, "UK_CIF_2.What_is_the_main_reason_for_your_business_visit_to_the_UK") ===
      "Permitted Paid Engagement",
  },
  "UK_CIF_2::Visit_purpose::Which_of_the_following_describes_your_main_form_of_Permitted_Paid_Engagement_in_the_UK":
    {
      visibleWhen: (scope, root) =>
        getValue(root, "UK_CIF_2.What_is_the_main_reason_for_your_business_visit_to_the_UK") ===
        "Permitted Paid Engagement",
    },
  "UK_CIF_2::Visit_purpose::What_is_the_main_reason_for_your_transit_visit_through_the_UK": {
    visibleWhen: (scope, root) => getMainVisitReason(root) === "Transit through the UK",
  },
  "UK_CIF_2::Visit_purpose::Where_will_you_arrive_in_the_UK": {
    visibleWhen: (scope, root) => getMainVisitReason(root) === "Transit through the UK",
  },
  "UK_CIF_2::Visit_purpose::What_is_the_flight_number_train_service_or_ship_name_that_you_will_arrive_on_include_operator_name":
    {
      visibleWhen: (scope, root) => getMainVisitReason(root) === "Transit through the UK",
    },
  "UK_CIF_2::Visit_purpose::Where_will_you_depart_the_UK_from": {
    visibleWhen: (scope, root) => getMainVisitReason(root) === "Transit through the UK",
  },
  "UK_CIF_2::Visit_purpose::What_is_the_flight_number_train_service_or_ship_name_that_you_will_depart_on":
    {
      visibleWhen: (scope, root) => getMainVisitReason(root) === "Transit through the UK",
    },
  "UK_CIF_2::Visit_purpose::Which_country_are_you_travelling_on_to_from_the_UK": {
    visibleWhen: (scope, root) => getMainVisitReason(root) === "Transit through the UK",
  },
  "UK_CIF_2::Visit_purpose::Why_are_you_going_to_this_country": {
    visibleWhen: (scope, root) => getMainVisitReason(root) === "Transit through the UK",
  },
  "UK_CIF_2::Visit_purpose::Details_of_your_visit": {
    visibleWhen: (scope, root) =>
      getMainVisitReason(root) === "Transit through the UK" &&
      getValue(root, "UK_CIF_2.Why_are_you_going_to_this_country") === "Other",
  },
  "UK_CIF_2::Visit_purpose::Why_are_you_travelling_through_the_UK": {
    visibleWhen: (scope, root) => getMainVisitReason(root) === "Transit through the UK",
  },
  "UK_CIF_2::Visit_purpose::Do_you_have_a_valid_visa_or_residence_permit_for_the_country_you_are_travelling_to":
    {
      visibleWhen: (scope, root) => getMainVisitReason(root) === "Transit through the UK",
    },
  "UK_CIF_2::Visit_purpose::What_is_the_reference_number_of_your_permit_or_visa_to_this_country":
    {
      visibleWhen: (scope, root) =>
        getValue(
          root,
          "UK_CIF_2.Do_you_have_a_valid_visa_or_residence_permit_for_the_country_you_are_travelling_to",
        ) === YES,
    },
  "UK_CIF_2::Visit_purpose::What_is_the_date_of_issue_for_your_visa": {
    visibleWhen: (scope, root) =>
      getValue(
        root,
        "UK_CIF_2.Do_you_have_a_valid_visa_or_residence_permit_for_the_country_you_are_travelling_to",
      ) === YES,
  },
  "UK_CIF_2::Visit_purpose::Where_was_the_visa_issued": {
    visibleWhen: (scope, root) =>
      getValue(
        root,
        "UK_CIF_2.Do_you_have_a_valid_visa_or_residence_permit_for_the_country_you_are_travelling_to",
      ) === YES,
  },
  "UK_CIF_2::Return_trip_information::Will_you_be_travelling_back_through_the_UK_following_your_visit_to_another_country":
    {
      visibleWhen: (scope, root) => getMainVisitReason(root) === "Transit through the UK",
    },
  "UK_CIF_2::Return_trip_information::Where_will_you_arrive_in_the_UK_while_your_return_trip": {
    visibleWhen: (scope, root) =>
      getValue(
        root,
        "UK_CIF_2.Will_you_be_travelling_back_through_the_UK_following_your_visit_to_another_country",
      ) === YES,
  },
  "UK_CIF_2::Return_trip_information::What_is_the_flight_number_train_service_or_ship_name_that_you_will_arrive_on_while_return_trip":
    {
      visibleWhen: (scope, root) =>
        getValue(
          root,
          "UK_CIF_2.Will_you_be_travelling_back_through_the_UK_following_your_visit_to_another_country",
        ) === YES,
    },
  "UK_CIF_2::Return_trip_information::Where_will_you_depart_the_UK_from_while_your_return_trip": {
    visibleWhen: (scope, root) =>
      getValue(
        root,
        "UK_CIF_2.Will_you_be_travelling_back_through_the_UK_following_your_visit_to_another_country",
      ) === YES,
  },
  "UK_CIF_2::Return_trip_information::What_is_the_flight_number_train_service_or_ship_name_that_you_will_depart_on_while_return_trip":
    {
      visibleWhen: (scope, root) =>
        getValue(
          root,
          "UK_CIF_2.Will_you_be_travelling_back_through_the_UK_following_your_visit_to_another_country",
        ) === YES,
    },
  "UK_CIF_2::Your_work_on_a_ship_or_aircraft::Which_organisation_or_agent_has_arranged_this_trip_for_you":
    {
      visibleWhen: (scope, root) =>
        getValue(root, "UK_CIF_2.What_is_the_main_reason_for_your_transit_visit_through_the_UK") ===
        "To start work on a ship or aircraft",
    },
  "UK_CIF_2::Your_work_on_a_ship_or_aircraft::When_do_you_expect_to_depart_the_UK": {
    visibleWhen: (scope, root) =>
      getValue(root, "UK_CIF_2.What_is_the_main_reason_for_your_transit_visit_through_the_UK") ===
      "To start work on a ship or aircraft",
  },
  "UK_CIF_2::Your_work_on_a_ship_or_aircraft::Where_will_you_depart_the_UK_from_to_work_on_ship_or_aircraft":
    {
      visibleWhen: (scope, root) =>
        getValue(
          root,
          "UK_CIF_2.What_is_the_main_reason_for_your_transit_visit_through_the_UK",
        ) === "To start work on a ship or aircraft",
    },
  "UK_CIF_2::Your_work_on_a_ship_or_aircraft::What_is_the_flight_number_or_name_of_the_ship_that_you_will_leave_the_UK_on":
    {
      visibleWhen: (scope, root) =>
        getValue(
          root,
          "UK_CIF_2.What_is_the_main_reason_for_your_transit_visit_through_the_UK",
        ) === "To start work on a ship or aircraft",
    },
  "UK_CIF_2::Your_work_on_a_ship_or_aircraft::What_work_will_you_be_doing_on_the_aircraft_or_ship":
    {
      visibleWhen: (scope, root) =>
        getValue(
          root,
          "UK_CIF_2.What_is_the_main_reason_for_your_transit_visit_through_the_UK",
        ) === "To start work on a ship or aircraft",
    },
  "UK_CIF_2::Reason_for_your_academic_visit::What_is_the_main_reason_for_your_academic_visit_to_the_UK":
    {
      visibleWhen: (scope, root) =>
        getMainVisitReason(root)?.startsWith("Academic visit") ||
        getMainVisitReason(root) === "Academic visit",
    },
  "UK_CIF_2::Reason_for_your_academic_visit::What_is_your_field_of_academic_expertise": {
    visibleWhen: (scope, root) =>
      getMainVisitReason(root)?.startsWith("Academic visit") ||
      getMainVisitReason(root) === "Academic visit",
  },
  "UK_CIF_2::Reason_for_your_academic_visit::Are_you_currently_working_in_this_field_at_an_academic_institution_or_higher_education_facility_ov":
    {
      visibleWhen: (scope, root) =>
        getMainVisitReason(root)?.startsWith("Academic visit") ||
        getMainVisitReason(root) === "Academic visit",
    },
  "UK_CIF_2::Reason_for_your_academic_visit::What_is_the_name_of_the_academic_institution_or_higher_education_facility_you_work_at":
    {
      visibleWhen: (scope, root) =>
        getValue(
          root,
          "UK_CIF_2.Are_you_currently_working_in_this_field_at_an_academic_institution_or_higher_education_facility_ov",
        ) === YES,
    },
  "UK_CIF_2::Reason_for_your_academic_visit::What_is_the_address_of_the_academic_institution_or_higher_education_facility_you_work_at":
    {
      visibleWhen: (scope, root) =>
        getValue(
          root,
          "UK_CIF_2.Are_you_currently_working_in_this_field_at_an_academic_institution_or_higher_education_facility_ov",
        ) === YES,
    },
  "UK_CIF_2::Reason_for_your_academic_visit::What_professional_qualifications_or_experience_do_you_hold":
    {
      visibleWhen: (scope, root) =>
        getMainVisitReason(root)?.startsWith("Academic visit") ||
        getMainVisitReason(root) === "Academic visit",
    },
  "UK_CIF_2::Reason_for_your_academic_visit::What_benefits_will_you_gain_from_this_trip_to_the_UK":
    {
      visibleWhen: (scope, root) =>
        getMainVisitReason(root)?.startsWith("Academic visit") ||
        getMainVisitReason(root) === "Academic visit",
    },
  "UK_CIF_2::Section::Do_you_need_to_obtain_permission_from_the_ATAS": {
    visibleWhen: (scope, root) =>
      getMainVisitReason(root)?.startsWith("Academic visit") ||
      getMainVisitReason(root) === "Academic visit",
  },
  "UK_CIF_2::Section::What_is_your_Academic_Technology_Approval_Scheme_ATAS_reference_number": {
    visibleWhen: (scope, root) =>
      getValue(root, "UK_CIF_2.Do_you_need_to_obtain_permission_from_the_ATAS") === YES,
  },
  "UK_CIF_2::Section::Will_you_be_paid_for_any_of_your_activities_while_in_the_UK": {
    visibleWhen: (scope, root) =>
      getMainVisitReason(root)?.startsWith("Academic visit") ||
      getMainVisitReason(root) === "Academic visit",
  },
  "UK_CIF_2::Section::Who_will_be_paying_you_while_you_are_in_the_UK": {
    visibleWhen: (scope, root) =>
      getValue(root, "UK_CIF_2.Will_you_be_paid_for_any_of_your_activities_while_in_the_UK") === YES,
  },
  "UK_CIF_2::Section::How_much_will_you_be_paid": {
    visibleWhen: (scope, root) =>
      getValue(root, "UK_CIF_2.Will_you_be_paid_for_any_of_your_activities_while_in_the_UK") === YES,
  },
  "UK_CIF_2::Section::Amount_you_will_receive": {
    visibleWhen: (scope, root) =>
      getValue(root, "UK_CIF_2.Will_you_be_paid_for_any_of_your_activities_while_in_the_UK") === YES,
  },
  "UK_CIF_2::Section::What_are_you_being_paid_for": {
    visibleWhen: (scope, root) =>
      getValue(root, "UK_CIF_2.Will_you_be_paid_for_any_of_your_activities_while_in_the_UK") === YES,
  },
  "UK_CIF_2::Section::Provide_activities_you_are_planning_to_do_in_UK": {
    visibleWhen: (scope, root) =>
      getMainVisitReason(root)?.startsWith("Academic visit") ||
      getMainVisitReason(root) === "Academic visit",
  },
  "UK_CIF_2::Section::How_long_do_you_plan_to_come_to_the_UK_for": {
    visibleWhen: (scope, root) =>
      getMainVisitReason(root)?.startsWith("Academic visit") ||
      getMainVisitReason(root) === "Academic visit",
  },
  "UK_CIF_2::Reason_for_your_academic_visit::Tell_us_about_your_future_spouse_or_civil_partner": {
    visibleWhen: (scope, root) => getMainVisitReason(root) === "Marriage or civil partnership",
  },
  "UK_CIF_2::Reason_for_your_academic_visit::Passport_number": {
    visibleWhen: (scope, root) => getMainVisitReason(root) === "Marriage or civil partnership",
  },
  "UK_CIF_2::Reason_for_your_academic_visit::Country_of_nationality_Future_Spouse": {
    visibleWhen: (scope, root) => getMainVisitReason(root) === "Marriage or civil partnership",
  },
  "UK_CIF_2::Reason_for_your_academic_visit::Date_of_your_wedding_or_civil_ceremony": {
    visibleWhen: (scope, root) => getMainVisitReason(root) === "Marriage or civil partnership",
  },
  "UK_CIF_2::Reason_for_your_academic_visit::Address_of_the_venue": {
    visibleWhen: (scope, root) => getMainVisitReason(root) === "Marriage or civil partnership",
  },
  "UK_CIF_2::Reason_for_your_academic_visit::Have_you_given_notice_at_a_Register_Office_in_the_UK":
    {
      visibleWhen: (scope, root) => getMainVisitReason(root) === "Marriage or civil partnership",
    },
  "UK_CIF_2::Reason_for_your_academic_visit::Have_you_been_married_or_in_a_civil_partnership_before":
    {
      visibleWhen: (scope, root) => getMainVisitReason(root) === "Marriage or civil partnership",
    },
  "UK_CIF_2::Reason_for_your_academic_visit::Where_will_you_go_for_medical_treatment": {
    visibleWhen: (scope, root) =>
      getMainVisitReason(root) === "Private medical treatment or organ donation",
  },
  "UK_CIF_2::Reason_for_your_academic_visit::Clinic_or_Hospital_Address": {
    visibleWhen: (scope, root) =>
      getMainVisitReason(root) === "Private medical treatment or organ donation",
  },
  "UK_CIF_2::Reason_for_your_academic_visit::Clinic_or_Hospital_Telephone_number": {
    visibleWhen: (scope, root) =>
      getMainVisitReason(root) === "Private medical treatment or organ donation",
  },
  "UK_CIF_2::Reason_for_your_academic_visit::Does_your_medical_treatment_involve_organ_donation":
    {
      visibleWhen: (scope, root) =>
        getMainVisitReason(root) === "Private medical treatment or organ donation",
    },
  "UK_CIF_2::Reason_for_your_academic_visit::Provide_details_about_the_treatment_you_will_have": {
    visibleWhen: (scope, root) =>
      getMainVisitReason(root) === "Private medical treatment or organ donation",
  },
  "UK_CIF_2::Reason_for_your_academic_visit::Full_name_of_the_intended_recipient_who_will_be_receiving_the_organ_s_from_you":
    {
      visibleWhen: (scope, root) =>
        getValue(root, "UK_CIF_2.Does_your_medical_treatment_involve_organ_donation") === YES,
    },
  "UK_CIF_2::Reason_for_your_academic_visit::Select_which_type_of_visa_leave_to_enter_or_remain_or_other_permission_they_have":
    {
      visibleWhen: (scope, root) =>
        getValue(root, "UK_CIF_2.Does_your_medical_treatment_involve_organ_donation") === YES,
    },
  "UK_CIF_2::Reason_for_your_academic_visit::What_type_of_visa_leave_to_enter_or_remain_or_other_permission_do_they_have":
    {
      visibleWhen: (scope, root) =>
        getValue(root, "UK_CIF_2.Select_which_type_of_visa_leave_to_enter_or_remain_or_other_permission_they_have") ===
        "Other",
    },
  "UK_CIF_2::Reason_for_your_academic_visit::Organ_receiver_s_relationship_to_you": {
    visibleWhen: (scope, root) =>
      getValue(root, "UK_CIF_2.Does_your_medical_treatment_involve_organ_donation") === YES,
  },
  "UK_CIF_2::Reason_for_your_academic_visit::Are_you_receiving_payment_for_this_donation": {
    visibleWhen: (scope, root) =>
      getValue(root, "UK_CIF_2.Does_your_medical_treatment_involve_organ_donation") === YES,
  },
  "UK_CIF_2::Reason_for_your_academic_visit::How_much_will_you_be_paid_for_organ_donation": {
    visibleWhen: (scope, root) =>
      getValue(root, "UK_CIF_2.Are_you_receiving_payment_for_this_donation") === YES,
  },
  "UK_CIF_2::Reason_for_your_academic_visit::Amount_you_will_receive_for_organ_donation": {
    visibleWhen: (scope, root) =>
      getValue(root, "UK_CIF_2.Are_you_receiving_payment_for_this_donation") === YES,
  },
  "UK_CIF_2::Reason_for_your_academic_visit::Start_date_of_treatment": {
    visibleWhen: (scope, root) =>
      getMainVisitReason(root) === "Private medical treatment or organ donation",
  },
  "UK_CIF_2::Reason_for_your_academic_visit::End_date_of_treatment": {
    visibleWhen: (scope, root) =>
      getMainVisitReason(root) === "Private medical treatment or organ donation",
  },
  "UK_CIF_2::Reason_for_your_academic_visit::Will_you_pay_for_the_medical_treatment_yourself": {
    visibleWhen: (scope, root) =>
      getMainVisitReason(root) === "Private medical treatment or organ donation",
  },
  "UK_CIF_2::Reason_for_your_academic_visit::Who_is_paying_towards_the_cost_of_your_treatment": {
    visibleWhen: (scope, root) =>
      getValue(root, "UK_CIF_2.Will_you_pay_for_the_medical_treatment_yourself") === NO,
  },
  "UK_CIF_2::Reason_for_your_academic_visit::Name_of_the_charity": {
    visibleWhen: (scope, root) =>
      getValue(root, "UK_CIF_2.Who_is_paying_towards_the_cost_of_your_treatment") === "A charity",
  },
  "UK_CIF_2::Reason_for_your_academic_visit::Name_of_the_person_you_have_contact_with_in_the_charity_if_known":
    {
      visibleWhen: (scope, root) =>
        getValue(root, "UK_CIF_2.Who_is_paying_towards_the_cost_of_your_treatment") === "A charity",
    },
  "UK_CIF_2::Reason_for_your_academic_visit::Name_of_the_person_who_is_helping_you_for_treatment":
    {
      visibleWhen: (scope, root) =>
        getValue(root, "UK_CIF_2.Who_is_paying_towards_the_cost_of_your_treatment") === "Other",
    },
  "UK_CIF_2::Reason_for_your_academic_visit::Address_of_the_charity_or_person_who_is_helping": {
    visibleWhen: (scope, root) =>
      getValue(root, "UK_CIF_2.Will_you_pay_for_the_medical_treatment_yourself") === NO,
  },
  "UK_CIF_2::Reason_for_your_academic_visit::Telephone_number_of_charity_or_person_who_is_helping":
    {
      visibleWhen: (scope, root) =>
        getValue(root, "UK_CIF_2.Will_you_pay_for_the_medical_treatment_yourself") === NO,
    },
  "UK_CIF_2::Reason_for_your_academic_visit::How_much_money_will_they_be_paying_towards_your_treatment":
    {
      visibleWhen: (scope, root) =>
        getValue(root, "UK_CIF_2.Will_you_pay_for_the_medical_treatment_yourself") === NO,
    },
  "UK_CIF_2::Reason_for_your_academic_visit::Why_are_they_helping_to_pay_for_your_treatment": {
    visibleWhen: (scope, root) =>
      getValue(root, "UK_CIF_2.Will_you_pay_for_the_medical_treatment_yourself") === NO,
  },
  "UK_CIF_2::Reason_for_your_academic_visit::Are_you_enrolled_or_accepted_on_a_UK_course_at_an_accredited_institution":
    {
      visibleWhen: (scope, root) =>
        getMainVisitReason(root)?.startsWith("Short-term study") ||
        getMainVisitReason(root) === "Short-term study (up to 6 months)",
    },
  "UK_CIF_2::Reason_for_your_academic_visit::Is_the_course_you_plan_on_studying_a_recreational_course_lasting_no_longer_than_30_days":
    {
      visibleWhen: (scope, root) =>
        getMainVisitReason(root)?.startsWith("Short-term study") ||
        getMainVisitReason(root) === "Short-term study (up to 6 months)",
    },
  "UK_CIF_2::Reason_for_your_academic_visit::Institution_name": {
    visibleWhen: (scope, root) =>
      getMainVisitReason(root)?.startsWith("Short-term study") ||
      getMainVisitReason(root) === "Short-term study (up to 6 months)",
  },
  "UK_CIF_2::Reason_for_your_academic_visit::Course_name": {
    visibleWhen: (scope, root) =>
      getMainVisitReason(root)?.startsWith("Short-term study") ||
      getMainVisitReason(root) === "Short-term study (up to 6 months)",
  },
  "UK_CIF_2::Reason_for_your_academic_visit::Qualification_you_will_get": {
    visibleWhen: (scope, root) =>
      getMainVisitReason(root)?.startsWith("Short-term study") ||
      getMainVisitReason(root) === "Short-term study (up to 6 months)",
  },
  "UK_CIF_2::Reason_for_your_academic_visit::Course_start_date": {
    visibleWhen: (scope, root) =>
      getMainVisitReason(root)?.startsWith("Short-term study") ||
      getMainVisitReason(root) === "Short-term study (up to 6 months)",
  },
  "UK_CIF_2::Reason_for_your_academic_visit::Course_end_date": {
    visibleWhen: (scope, root) =>
      getMainVisitReason(root)?.startsWith("Short-term study") ||
      getMainVisitReason(root) === "Short-term study (up to 6 months)",
  },
  "UK_CIF_2::Visits_to_organisations_in_the_UK::Organisation_name": {
    visibleWhen: (scope, root) =>
      getValue(root, "UK_CIF_2.Will_you_be_visiting_a_company_or_organisation_in_the_UK") === YES,
  },
  "UK_CIF_2::Visits_to_organisations_in_the_UK::Have_you_been_invited_to_visit_by_someone_who_works_there":
    {
      visibleWhen: (scope, root) =>
        getValue(root, "UK_CIF_2.Will_you_be_visiting_a_company_or_organisation_in_the_UK") === YES,
    },
  "UK_CIF_2::Visits_to_organisations_in_the_UK::Name_of_inviter": {
    visibleWhen: (scope, root) =>
      getValue(root, "UK_CIF_2.Have_you_been_invited_to_visit_by_someone_who_works_there") === YES,
  },
  "UK_CIF_2::Visits_to_organisations_in_the_UK::What_sort_of_work_does_the_organisation_do": {
    visibleWhen: (scope, root) =>
      getValue(root, "UK_CIF_2.Will_you_be_visiting_a_company_or_organisation_in_the_UK") === YES,
  },
  "UK_CIF_2::Visits_to_organisations_in_the_UK::Organisation_Telephone_number": {
    visibleWhen: (scope, root) =>
      getValue(root, "UK_CIF_2.Will_you_be_visiting_a_company_or_organisation_in_the_UK") === YES,
  },
  "UK_CIF_2::Visits_to_organisations_in_the_UK::Enter_the_organisation_s_address": {
    visibleWhen: (scope, root) =>
      getValue(root, "UK_CIF_2.Will_you_be_visiting_a_company_or_organisation_in_the_UK") === YES,
  },
  "UK_CIF_2::Family_Information::Spouse_s_address": {
    visibleWhen: (scope, root) => getValue(root, "UK_CIF_2.Do_they_currently_live_with_you") === NO,
  },
  "UK_CIF_2::Family_Information::Spouse_s_passport_number": {
    visibleWhen: (scope, root) =>
      getValue(root, "UK_CIF_2.Will_they_be_travelling_with_you_to_the_UK") === YES,
  },
  "UK_CIF_2::Dependent_details::Dependent_details": {
    visibleWhen: (scope, root) =>
      getValue(root, "UK_CIF_2.Does_anyone_rely_on_you_for_financial_support") === YES,
  },
  "UK_CIF_2::Section2::Father_s_Country_of_nationality_when_you_were_born": {
    visibleWhen: (scope, root) =>
      getValue(root, "UK_CIF_2.Have_your_father_always_had_the_same_nationality") === NO,
  },
  "UK_CIF_2::Section2::Mother_s_Country_of_nationality_when_you_were_born": {
    visibleWhen: (scope, root) =>
      getValue(root, "UK_CIF_2.Have_your_mother_always_had_the_same_nationality") === NO,
  },
  "UK_CIF_2::Relatives_In_the_UK::Relatives_In_the_UK": {
    visibleWhen: (scope, root) => getValue(root, "UK_CIF_2.Do_you_have_any_family_in_the_UK") === YES,
  },
  "UK_CIF_2::Adults_travelling_with_you::Which_adult_will_travel_with_you_if_two_adults_are_travelling_with_you":
    {
      visibleWhen: (scope, root) =>
        getValue(root, "UK_CIF_2.How_many_adults_do_you_want_to_list_on_your_visa") === "2 adults",
    },
  "UK_CIF_2::Adults_travelling_with_you::Which_adult_will_travel_with_you_if_single_adult_is_travelling_with_you":
    {
      visibleWhen: (scope, root) =>
        getValue(root, "UK_CIF_2.How_many_adults_do_you_want_to_list_on_your_visa") === "1 adult",
    },
  "UK_CIF_2::Adults_travelling_with_you::Company_or_group_name": {
    visibleWhen: (scope, root) =>
      getValue(root, "UK_CIF_2.Will_you_be_travelling_to_the_UK_as_part_of_an_organised_group") ===
      YES,
  },
  "UK_CIF_2::Adults_travelling_with_you::Who_will_you_be_travelling_with_to_the_UK": {
    visibleWhen: (scope, root) =>
      getValue(
        root,
        "UK_CIF_2.Will_you_be_travelling_to_the_UK_with_someone_who_is_not_your_partner_spouse_or_dependant",
      ) === YES,
  },
  "UK_CIF_2::Adults_travelling_with_you::Country_of_nationality_Co_Traveller": {
    visibleWhen: (scope, root) =>
      getValue(
        root,
        "UK_CIF_2.Will_you_be_travelling_to_the_UK_with_someone_who_is_not_your_partner_spouse_or_dependant",
      ) === YES,
  },
  "UK_CIF_2::Adults_travelling_with_you::Relationship_to_you": {
    visibleWhen: (scope, root) =>
      getValue(
        root,
        "UK_CIF_2.Will_you_be_travelling_to_the_UK_with_someone_who_is_not_your_partner_spouse_or_dependant",
      ) === YES,
  },
  "UK_CIF_2::Adults_travelling_with_you::Enter_their_relationship_to_you": {
    visibleWhen: (scope, root) => getValue(root, "UK_CIF_2.Relationship_to_you") === "Other",
  },
  "UK_CIF_2::Accommodation_in_UK::Accommodation_in_UK": {
    visibleWhen: (scope, root) =>
      getValue(root, "UK_CIF_2.Do_you_have_an_address_for_where_you_are_going_to_stay_in_the_UK") ===
      YES,
  },
  "UK_CIF_2::Section1::Where_do_you_plan_to_stay_in_the_UK": {
    visibleWhen: (scope, root) =>
      getValue(root, "UK_CIF_2.Do_you_have_an_address_for_where_you_are_going_to_stay_in_the_UK") ===
      NO,
  },
  "UK_CIF_3::Previous_travel_history::How_many_times_have_you_been_to_the_UK_in_the_past_10_years": {
    visibleWhen: (scope, root) =>
      getValue(root, "UK_CIF_3.Have_you_been_to_the_UK_in_the_past_10_years") === YES,
  },
  "UK_CIF_3::Your_most_recent_time_in_the_UK::Your_most_recent_time_in_the_UK": {
    visibleWhen: (scope, root) =>
      getValue(root, "UK_CIF_3.Have_you_been_to_the_UK_in_the_past_10_years") === YES,
  },
  "UK_CIF_3::Section2::Which_country_did_you_visit_most_recently": {
    visibleWhen: (scope, root) =>
      getValue(
        root,
        "UK_CIF_3.How_many_times_have_you_visited_Australia_Canada_New_Zealand_USA_Switzerland_or_the_European_Econo",
      ) !== "Zero",
  },
  "UK_CIF_3::Section2::What_was_the_reason_for_your_visit": {
    visibleWhen: (scope, root) =>
      getValue(
        root,
        "UK_CIF_3.How_many_times_have_you_visited_Australia_Canada_New_Zealand_USA_Switzerland_or_the_European_Econo",
      ) !== "Zero",
  },
  "UK_CIF_3::Section2::Date_of_your_most_recent_visit": {
    visibleWhen: (scope, root) =>
      getValue(
        root,
        "UK_CIF_3.How_many_times_have_you_visited_Australia_Canada_New_Zealand_USA_Switzerland_or_the_European_Econo",
      ) !== "Zero",
  },
  "UK_CIF_3::Section2::End_date_of_your_most_recent_visit": {
    visibleWhen: (scope, root) =>
      getValue(
        root,
        "UK_CIF_3.How_many_times_have_you_visited_Australia_Canada_New_Zealand_USA_Switzerland_or_the_European_Econo",
      ) !== "Zero",
  },
  "UK_CIF_3::Section2::Which_second_country_did_you_visit_recently": {
    visibleWhen: (scope, root) => {
      const value = getValue(
        root,
        "UK_CIF_3.How_many_times_have_you_visited_Australia_Canada_New_Zealand_USA_Switzerland_or_the_European_Econo",
      );
      return value === "2 to 5 times" || value === "6 or more times";
    },
  },
  "UK_CIF_3::Section2::Date_of_your_second_recent_visit": {
    visibleWhen: (scope, root) => {
      const value = getValue(
        root,
        "UK_CIF_3.How_many_times_have_you_visited_Australia_Canada_New_Zealand_USA_Switzerland_or_the_European_Econo",
      );
      return value === "2 to 5 times" || value === "6 or more times";
    },
  },
  "UK_CIF_3::Section2::End_date_of_your_second_recent_visit": {
    visibleWhen: (scope, root) => {
      const value = getValue(
        root,
        "UK_CIF_3.How_many_times_have_you_visited_Australia_Canada_New_Zealand_USA_Switzerland_or_the_European_Econo",
      );
      return value === "2 to 5 times" || value === "6 or more times";
    },
  },
  "UK_CIF_3::World_travel_history::World_travel_history": {
    visibleWhen: (scope, root) =>
      getValue(root, "UK_CIF_3.Have_you_been_to_any_other_countries_in_the_past_10_years") === YES,
  },
  "UK_CIF_3::Details_of_an_immigration_problem::Details_of_an_immigration_problem": {
    visibleWhen: (scope, root) => getValue(root, "UK_CIF_3.Above_the_Immigration_history") === YES,
  },
  "UK_CIF_3::History_Breach_of_UK_immigration_law::History_Breach_of_UK_immigration_law": {
    visibleWhen: (scope, root) =>
      getValue(root, "UK_CIF_3.Above_the_Breach_of_UK_immigration_law") === YES,
  },
  "UK_CIF_3::Medical_treatment_in_UK_Main_applicant::Medical_treatment_in_UK_Main_applicant": {
    visibleWhen: (scope, root) =>
      getValue(root, "UK_CIF_3.Have_you_ever_been_given_medical_treatment_in_the_UK") === YES,
  },
  "UK_CIF_3::Section::Were_you_told_that_you_had_to_pay_the_hospital_clinic_or_doctor_s_surgery_for_your_medical_treatment":
    {
      visibleWhen: (scope, root) =>
        getValue(root, "UK_CIF_3.Have_you_ever_been_given_medical_treatment_in_the_UK") === YES,
    },
  "UK_CIF_3::Section::Have_you_paid_the_full_amount": {
    visibleWhen: (scope, root) =>
      getValue(
        root,
        "UK_CIF_3.Were_you_told_that_you_had_to_pay_the_hospital_clinic_or_doctor_s_surgery_for_your_medical_treatment",
      ) === YES,
  },
  "UK_CIF_3::Section1::What_is_your_National_Insurance_number": {
    visibleWhen: (scope, root) =>
      getValue(root, "UK_CIF_3.Do_you_have_a_UK_National_Insurance_number") === YES,
  },
  "UK_CIF_3::Section1::Enter_your_licence_number_if_you_know_it": {
    visibleWhen: (scope, root) =>
      getValue(root, "UK_CIF_3.Do_you_have_a_UK_driving_licence") === YES,
  },
  "UK_CIF_3::Public_funds_Main_applicant::Public_funds_Main_applicant": {
    visibleWhen: (scope, root) =>
      getValue(root, "UK_CIF_3.Have_you_received_any_public_funds_money_in_the_UK") === YES,
  },
  "UK_CIF_3::Convictions_and_other_penalties::Convictions_and_other_penalties": {
    visibleWhen: (scope, root) =>
      getValue(
        root,
        "UK_CIF_3.Have_you_ever_had_any_convictions_offences_cautions_penalties_or_court_judgments_including_under_U",
      ) === YES,
  },
  "UK_CIF_3::Section5::Have_you_ever_worked_for_Armed_Forces_career": {
    visibleWhen: (scope, root) =>
      getValue(
        root,
        "UK_CIF_3.Have_you_ever_worked_for_Armed_Forces_Any_government_Intelligence_services_Security_organisations",
      ) === YES,
  },
  "UK_CIF_3::Section5::Have_you_ever_worked_for_Armed_Forces_Armed_Forces_compulsory_national_or_military_service":
    {
      visibleWhen: (scope, root) =>
        getValue(
          root,
          "UK_CIF_3.Have_you_ever_worked_for_Armed_Forces_Any_government_Intelligence_services_Security_organisations",
        ) === YES,
    },
  "UK_CIF_3::Section5::Have_you_ever_worked_for_Intelligence_services": {
    visibleWhen: (scope, root) =>
      getValue(
        root,
        "UK_CIF_3.Have_you_ever_worked_for_Armed_Forces_Any_government_Intelligence_services_Security_organisations",
      ) === YES,
  },
  "UK_CIF_3::Section5::Have_you_ever_worked_for_Security_organisations_including_police_and_private_security_services":
    {
      visibleWhen: (scope, root) =>
        getValue(
          root,
          "UK_CIF_3.Have_you_ever_worked_for_Armed_Forces_Any_government_Intelligence_services_Security_organisations",
        ) === YES,
    },
  "UK_CIF_3::Section5::Have_you_ever_worked_for_Media_organisations": {
    visibleWhen: (scope, root) =>
      getValue(
        root,
        "UK_CIF_3.Have_you_ever_worked_for_Armed_Forces_Any_government_Intelligence_services_Security_organisations",
      ) === YES,
  },
  "UK_CIF_3::Section5::Have_you_ever_worked_for_Judiciary_including_work_as_a_judge_or_magistrate":
    {
      visibleWhen: (scope, root) =>
        getValue(
          root,
          "UK_CIF_3.Have_you_ever_worked_for_Armed_Forces_Any_government_Intelligence_services_Security_organisations",
        ) === YES,
    },
};

function getFieldOverride(formName, sectionLinkName, fieldLinkName) {
  return FIELD_OVERRIDES[`${formName}::${sectionLinkName}::${fieldLinkName}`] ?? {};
}

function buildFieldConfig(formName, sectionLinkName, field, options = {}) {
  const override = getFieldOverride(formName, sectionLinkName, field.link_name);
  const choiceValues = normalizeChoices(field);
  const isCountryField =
    field.choices === "See shared country_list" ||
    ((field.type === "Dropdown" || field.type === 12) &&
      field.display_name.toLowerCase().includes("country") &&
      choiceValues.length >= 100);
  const type = isCountryField ? "country" : mapFieldType(field.type);
  const config = {
    type,
    sourceForm: formName,
    sourceSection: sectionLinkName,
    displayName: field.display_name,
    linkName: field.link_name,
    name: options.itemContext ? field.link_name : getFieldPath(formName, field.link_name),
    mandatory: field.mandatory ?? false,
    required: override.required ?? field.mandatory ?? false,
    visibleWhen: override.visibleWhen,
    html: field.text,
    description: field.description?.value,
  };

  if (type === "select" || type === "radio" || type === "checkbox" || type === "country") {
    config.options = choiceValues;
  }

  if (type === "name") {
    config.subfields =
      field.subfields?.map((subfield) =>
        typeof subfield === "string"
          ? {
              is_hidden: false,
              column_name:
                subfield === "First Name/Surname/Family Name" ? "first_name" : "last_name",
              display_name: subfield,
              link_name:
                subfield === "First Name/Surname/Family Name" ? "first_name" : "last_name",
            }
          : subfield,
      ) ?? DEFAULT_NAME_SUBFIELDS;
    config.requiredKeys = config.subfields
      .filter((subfield) => !subfield.is_hidden)
      .map((subfield) => subfield.link_name);
  }

  if (type === "address") {
    config.subfields = field.subfields ?? DEFAULT_ADDRESS_SUBFIELDS;
    config.requiredKeys = config.subfields
      .filter((subfield) => !subfield.is_hidden)
      .map((subfield) => subfield.link_name);
  }

  return config;
}

function buildArrayField(formName, section) {
  return {
    type: "array",
    sourceForm: formName,
    sourceSection: section.link_name,
    displayName: section.display_name,
    linkName: section.link_name,
    name: getSectionPath(formName, section.link_name),
    required: false,
    visibleWhen:
      getFieldOverride(formName, section.link_name, section.link_name).visibleWhen ?? undefined,
    itemFields: (section.fields ?? []).map((field) =>
      buildFieldConfig(formName, section.link_name, field, { itemContext: true }),
    ),
  };
}

function buildSectionCard(formName, sectionLinkName, options = {}) {
  const section = getSection(formName, sectionLinkName);
  const fields = section?.fields ?? [];
  const filteredFields = options.include
    ? fields.filter((field) => options.include.includes(field.link_name))
    : fields.filter((field) => !(options.exclude ?? []).includes(field.link_name));

  return {
    title: options.title ?? section.display_name,
    sourceForm: formName,
    sourceSection: sectionLinkName,
    fields:
      section.type === 21 || section.type === "Subform"
        ? [buildArrayField(formName, section)]
        : filteredFields.map((field) => buildFieldConfig(formName, sectionLinkName, field)),
  };
}

function buildGroupedSection({ key, index, label, route, title, sections }) {
  return { key, index, label, route, title, sections };
}

export const WIZARD_STEPS = [
  buildGroupedSection({
    index: 1,
    key: "identity",
    label: "Identity",
    route: "/step-1",
    title: "Identity & Personal Details",
    sections: [
      buildSectionCard("UK_CIF_1", "Applicant_s_personal_information", {
        include: [
          "Your_name_as_printed_in_your_passport",
          "Are_you_now_or_have_you_ever_been_known_by_another_name",
          "Your_other_name",
          "Gender",
          "What_is_your_relationship_status",
          "Date_of_Birth",
          "Place_of_Birth",
          "Country_of_Birth",
          "Country_of_Nationality",
        ],
      }),
      buildSectionCard(
        "UK_CIF_1",
        "Do_you_currently_hold_or_have_you_ever_held_any_other_nationality_or_citizenship",
      ),
    ],
  }),
  buildGroupedSection({
    index: 2,
    key: "contact",
    label: "Contact",
    route: "/step-2",
    title: "Contact & Address",
    sections: [
      buildSectionCard("UK_CIF_1", "Contact_details_Personal_Information"),
      buildSectionCard("UK_CIF_1", "Applicant_s_personal_information", {
        include: [
          "Your_current_residence_address",
          "How_long_have_you_lived_at_this_address",
          "TimeValue",
          "What_is_the_ownership_status_of_your_home",
          "Give_more_details_about_your_living_situation_such_as_who_you_live_with_and_who_owns_the_property",
          "Is_this_address_also_your_correspondence_address",
          "Correspondence_Address",
        ],
        title: "Address details",
      }),
    ],
  }),
  buildGroupedSection({
    index: 3,
    key: "passport",
    label: "Documents",
    route: "/step-3",
    title: "Passport & Travel Documents",
    sections: [
      buildSectionCard("UK_CIF_1", "Applicant_s_passport_details"),
      buildSectionCard("UK_CIF_3", "Section2", {
        include: [
          "Have_you_been_issued_with_a_UK_visa_in_the_past_10_years",
          "Date_of_visa_issue",
          "Have_you_applied_for_leave_to_remain_in_the_UK_in_the_past_10_years",
          "Date_of_application",
          "What_was_the_result_of_your_application",
        ],
        title: "UK visa history",
      }),
    ],
  }),
  buildGroupedSection({
    index: 4,
    key: "financials",
    label: "Financials",
    route: "/step-4",
    title: "Employment, Income & Financials",
    sections: [
      buildSectionCard("UK_CIF_1", "Employment_details"),
      buildSectionCard("UK_CIF_1", "Applicant_s_self_employment_details"),
      buildSectionCard("UK_CIF_1", "Income_and_savings"),
      buildSectionCard("UK_CIF_1", "About_your_cost_of_visit_and_expenses"),
      buildSectionCard("UK_CIF_1", "Visit_details", {
        include: [
          "Will_anyone_be_paying_towards_the_cost_of_your_visit",
          "Who_is_paying_towards_the_cost_of_your_visit",
          "Name_of_the_person_entity_who_is_paying_cost_for_your_visit",
          "Address_of_the_person_entity_who_is_paying_cost_for_your_visit",
          "How_much_money_will_they_be_paying_towards_your_visit",
          "Amount_they_pay_for_your_visit",
          "Why_are_they_helping_to_pay_for_your_visit",
          "Will_anyone_other_be_paying_towards_the_cost_of_your_visit_2nd_Person",
          "Who_is_paying_towards_the_cost_of_your_visit_2nd_Person",
          "Name_of_the_person_entity_who_is_paying_cost_for_your_visit1",
          "Amount_the_second_person_will_pay_for_your_visit",
          "Why_are_they_helping_to_pay_for_your_visit_2nd_Person",
        ],
        title: "Sponsors",
      }),
    ],
  }),
  buildGroupedSection({
    index: 5,
    key: "visitPlans",
    label: "Visit Plans",
    route: "/step-5",
    title: "Visit Purpose & UK Plans",
    sections: [
      buildSectionCard("UK_CIF_1", "Visit_details", {
        include: [
          "Date_you_plan_to_arrive_in_the_UK",
          "Date_you_plan_to_leave_the_UK",
          "UK_officials_may_have_to_talk_to_you_about_your_application_Which_language_would_you_prefer_to_use",
          "Which_language_would_you_prefer_to_use",
        ],
        title: "Visit details",
      }),
      buildSectionCard("UK_CIF_1", "Visit_purpose"),
      buildSectionCard("UK_CIF_2", "Visit_purpose", {
        exclude: ["What_is_the_main_reason_for_your_visit_to_the_UK1"],
      }),
      buildSectionCard("UK_CIF_2", "Return_trip_information"),
      buildSectionCard("UK_CIF_2", "Your_work_on_a_ship_or_aircraft"),
      buildSectionCard("UK_CIF_2", "Reason_for_your_academic_visit"),
      buildSectionCard("UK_CIF_2", "Section"),
      buildSectionCard("UK_CIF_2", "Visits_to_organisations_in_the_UK"),
      buildSectionCard("UK_CIF_2", "Family_Information"),
      buildSectionCard("UK_CIF_2", "People_financially_dependent_on_you"),
      buildSectionCard("UK_CIF_2", "Dependent_details"),
      buildSectionCard("UK_CIF_2", "Section2", {
        title: "Parents and family in the UK",
      }),
      buildSectionCard("UK_CIF_2", "Relatives_In_the_UK"),
      buildSectionCard("UK_CIF_2", "Adults_travelling_with_you"),
      buildSectionCard("UK_CIF_2", "Accommodation_in_UK"),
      buildSectionCard("UK_CIF_2", "Section1"),
    ],
  }),
  buildGroupedSection({
    index: 6,
    key: "travelHistory",
    label: "Travel History",
    route: "/step-6",
    title: "Travel History & Immigration Background",
    sections: [
      buildSectionCard("UK_CIF_3", "Previous_travel_history"),
      buildSectionCard("UK_CIF_3", "Your_most_recent_time_in_the_UK"),
      buildSectionCard("UK_CIF_3", "Section2", {
        include: [
          "How_many_times_have_you_visited_Australia_Canada_New_Zealand_USA_Switzerland_or_the_European_Econo",
          "Which_country_did_you_visit_most_recently",
          "What_was_the_reason_for_your_visit",
          "Date_of_your_most_recent_visit",
          "End_date_of_your_most_recent_visit",
          "Which_second_country_did_you_visit_recently",
          "Date_of_your_second_recent_visit",
          "End_date_of_your_second_recent_visit",
          "Have_you_been_to_any_other_countries_in_the_past_10_years",
        ],
        title: "International travel",
      }),
      buildSectionCard("UK_CIF_3", "World_travel_history"),
      buildSectionCard("UK_CIF_3", "Section3"),
      buildSectionCard("UK_CIF_3", "Details_of_an_immigration_problem"),
      buildSectionCard("UK_CIF_3", "Section4"),
      buildSectionCard("UK_CIF_3", "History_Breach_of_UK_immigration_law"),
    ],
  }),
  buildGroupedSection({
    index: 7,
    key: "character",
    label: "Background",
    route: "/step-7",
    title: "Character, Legal & Security Background",
    sections: [
      buildSectionCard("UK_CIF_3", "Section"),
      buildSectionCard("UK_CIF_3", "Medical_treatment_in_UK_Main_applicant"),
      buildSectionCard("UK_CIF_3", "Section1"),
      buildSectionCard("UK_CIF_3", "Public_funds_Main_applicant"),
      buildSectionCard("UK_CIF_3", "Other_history"),
      buildSectionCard("UK_CIF_3", "Convictions_and_other_penalties"),
      buildSectionCard("UK_CIF_3", "Section5"),
    ],
  }),
];

export const STEP_LABELS = WIZARD_STEPS.map(({ index, key, label }) => ({
  index,
  key,
  label,
}));
