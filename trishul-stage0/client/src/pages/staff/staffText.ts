// Text for the staff area in English, Bengali and Hindi.
// Kept in its own file so the main language files stay untouched. Please have a native speaker review bn and hi.
import { useI18n } from '../../lib/i18n';

const en = {
  'staff.nav': 'Staff area', 'staff.title': 'Staff area',
  'staff.intro': 'Tools for TRISHUL coordinators, providers and partners. You see only what your role allows.',
  'staff.yourRoles': 'Your roles', 'staff.noRoles': 'You have no staff roles.', 'staff.superAdmin': 'Super Admin',
  'staff.manageRoles': 'Roles and organisations', 'staff.notifications': 'Notifications',
  'staff.soon': 'Tools for your role will appear here as each stage is built.',
  'staff.denied': 'You do not have access to this area.', 'staff.error': 'Something went wrong. Please try again.',
  'roles.title': 'Roles and organisations',
  'roles.intro': 'Give a role to an adult account. Every change is recorded in the audit log.',
  'roles.searchLabel': 'Find a person by name', 'roles.search': 'Search', 'roles.noHits': 'No matching accounts.',
  'roles.teenNo': 'Teen account: cannot hold a role', 'roles.picked': 'Selected: {name}',
  'roles.role': 'Role', 'roles.org': 'Organisation', 'roles.grant': 'Give role', 'roles.granted': 'Role given.',
  'roles.current': 'Current roles', 'roles.none': 'No roles given yet.', 'roles.revoke': 'Remove',
  'roles.confirm': 'Tap again to confirm', 'roles.revoked': 'Role removed.',
  'org.title': 'Organisations', 'org.name': 'Organisation name', 'org.type': 'Type', 'org.create': 'Add organisation',
  'org.created': 'Organisation added (pending).', 'org.none': 'No organisations yet.', 'org.activate': 'Activate', 'org.suspend': 'Suspend',
  'org.status.pending': 'Pending', 'org.status.active': 'Active', 'org.status.suspended': 'Suspended',
  'ot.pharmacy': 'Pharmacy', 'ot.hospital': 'Hospital', 'ot.ambulance': 'Ambulance provider', 'ot.nursing_home': 'Nursing home', 'ot.employer': 'Employer', 'ot.other': 'Other',
  'r.safety_coordinator': 'Safety Coordinator', 'r.delivery_coordinator': 'Delivery Coordinator', 'r.employment_coordinator': 'Employment Coordinator',
  'r.volunteer': 'Volunteer', 'r.delivery_worker': 'Delivery Worker', 'r.employer': 'Employer', 'r.pharmacy_staff': 'Pharmacy staff',
  'r.hospital_staff': 'Hospital staff', 'r.ambulance_staff': 'Ambulance staff', 'r.nursing_home_staff': 'Nursing home staff',
  'notif.title': 'Notifications', 'notif.none': 'No notifications yet.', 'notif.markAll': 'Mark all as read', 'notif.new': 'New', 'notif.open': 'Open', 'notif.read': 'Mark as read',
  'c.select': 'Select…',
} as const;
export type StaffKey = keyof typeof en;

const bn: Record<StaffKey, string> = {
  'staff.nav': 'কর্মী এলাকা', 'staff.title': 'কর্মী এলাকা',
  'staff.intro': 'TRISHUL সমন্বয়কারী, সেবাদাতা ও অংশীদারদের জন্য টুল। আপনার ভূমিকা যতটুকু অনুমতি দেয়, ততটুকুই দেখতে পাবেন।',
  'staff.yourRoles': 'আপনার ভূমিকা', 'staff.noRoles': 'আপনার কোনো কর্মী ভূমিকা নেই।', 'staff.superAdmin': 'সুপার অ্যাডমিন',
  'staff.manageRoles': 'ভূমিকা ও প্রতিষ্ঠান', 'staff.notifications': 'বিজ্ঞপ্তি',
  'staff.soon': 'প্রতিটি ধাপ তৈরি হলে আপনার ভূমিকার টুল এখানে দেখা যাবে।',
  'staff.denied': 'এই অংশে আপনার প্রবেশাধিকার নেই।', 'staff.error': 'কিছু ভুল হয়েছে। আবার চেষ্টা করুন।',
  'roles.title': 'ভূমিকা ও প্রতিষ্ঠান',
  'roles.intro': 'প্রাপ্তবয়স্ক অ্যাকাউন্টকে ভূমিকা দিন। প্রতিটি পরিবর্তন অডিট লগে রেকর্ড হয়।',
  'roles.searchLabel': 'নাম দিয়ে ব্যক্তিকে খুঁজুন', 'roles.search': 'খুঁজুন', 'roles.noHits': 'কোনো মিল পাওয়া যায়নি।',
  'roles.teenNo': 'কিশোর অ্যাকাউন্ট: ভূমিকা পেতে পারে না', 'roles.picked': 'নির্বাচিত: {name}',
  'roles.role': 'ভূমিকা', 'roles.org': 'প্রতিষ্ঠান', 'roles.grant': 'ভূমিকা দিন', 'roles.granted': 'ভূমিকা দেওয়া হয়েছে।',
  'roles.current': 'বর্তমান ভূমিকা', 'roles.none': 'এখনও কোনো ভূমিকা দেওয়া হয়নি।', 'roles.revoke': 'সরান',
  'roles.confirm': 'নিশ্চিত করতে আবার চাপুন', 'roles.revoked': 'ভূমিকা সরানো হয়েছে।',
  'org.title': 'প্রতিষ্ঠান', 'org.name': 'প্রতিষ্ঠানের নাম', 'org.type': 'ধরন', 'org.create': 'প্রতিষ্ঠান যোগ করুন',
  'org.created': 'প্রতিষ্ঠান যোগ হয়েছে (অপেক্ষমাণ)।', 'org.none': 'এখনও কোনো প্রতিষ্ঠান নেই।', 'org.activate': 'সক্রিয় করুন', 'org.suspend': 'স্থগিত করুন',
  'org.status.pending': 'অপেক্ষমাণ', 'org.status.active': 'সক্রিয়', 'org.status.suspended': 'স্থগিত',
  'ot.pharmacy': 'ফার্মেসি', 'ot.hospital': 'হাসপাতাল', 'ot.ambulance': 'অ্যাম্বুলেন্স সেবাদাতা', 'ot.nursing_home': 'নার্সিং হোম', 'ot.employer': 'নিয়োগকর্তা', 'ot.other': 'অন্যান্য',
  'r.safety_coordinator': 'নিরাপত্তা সমন্বয়কারী', 'r.delivery_coordinator': 'ডেলিভারি সমন্বয়কারী', 'r.employment_coordinator': 'কর্মসংস্থান সমন্বয়কারী',
  'r.volunteer': 'স্বেচ্ছাসেবক', 'r.delivery_worker': 'ডেলিভারি কর্মী', 'r.employer': 'নিয়োগকর্তা', 'r.pharmacy_staff': 'ফার্মেসি কর্মী',
  'r.hospital_staff': 'হাসপাতাল কর্মী', 'r.ambulance_staff': 'অ্যাম্বুলেন্স কর্মী', 'r.nursing_home_staff': 'নার্সিং হোম কর্মী',
  'notif.title': 'বিজ্ঞপ্তি', 'notif.none': 'এখনও কোনো বিজ্ঞপ্তি নেই।', 'notif.markAll': 'সব পঠিত চিহ্নিত করুন', 'notif.new': 'নতুন', 'notif.open': 'খুলুন', 'notif.read': 'পঠিত চিহ্নিত করুন',
  'c.select': 'বেছে নিন…',
};

const hi: Record<StaffKey, string> = {
  'staff.nav': 'स्टाफ क्षेत्र', 'staff.title': 'स्टाफ क्षेत्र',
  'staff.intro': 'TRISHUL समन्वयकों, सेवा प्रदाताओं और साझेदारों के लिए टूल। आपकी भूमिका जितनी अनुमति देती है, उतना ही आप देखेंगे।',
  'staff.yourRoles': 'आपकी भूमिकाएँ', 'staff.noRoles': 'आपकी कोई स्टाफ भूमिका नहीं है।', 'staff.superAdmin': 'सुपर एडमिन',
  'staff.manageRoles': 'भूमिकाएँ और संस्थाएँ', 'staff.notifications': 'सूचनाएँ',
  'staff.soon': 'हर चरण बनने पर आपकी भूमिका के टूल यहाँ दिखेंगे।',
  'staff.denied': 'इस क्षेत्र तक आपकी पहुँच नहीं है।', 'staff.error': 'कुछ गलत हो गया। कृपया फिर कोशिश करें।',
  'roles.title': 'भूमिकाएँ और संस्थाएँ',
  'roles.intro': 'किसी वयस्क खाते को भूमिका दें। हर बदलाव ऑडिट लॉग में दर्ज होता है।',
  'roles.searchLabel': 'नाम से व्यक्ति खोजें', 'roles.search': 'खोजें', 'roles.noHits': 'कोई मिलता-जुलता खाता नहीं मिला।',
  'roles.teenNo': 'किशोर खाता: भूमिका नहीं पा सकता', 'roles.picked': 'चुना गया: {name}',
  'roles.role': 'भूमिका', 'roles.org': 'संस्था', 'roles.grant': 'भूमिका दें', 'roles.granted': 'भूमिका दे दी गई।',
  'roles.current': 'मौजूदा भूमिकाएँ', 'roles.none': 'अभी तक कोई भूमिका नहीं दी गई।', 'roles.revoke': 'हटाएँ',
  'roles.confirm': 'पुष्टि के लिए फिर दबाएँ', 'roles.revoked': 'भूमिका हटा दी गई।',
  'org.title': 'संस्थाएँ', 'org.name': 'संस्था का नाम', 'org.type': 'प्रकार', 'org.create': 'संस्था जोड़ें',
  'org.created': 'संस्था जोड़ी गई (लंबित)।', 'org.none': 'अभी तक कोई संस्था नहीं।', 'org.activate': 'सक्रिय करें', 'org.suspend': 'निलंबित करें',
  'org.status.pending': 'लंबित', 'org.status.active': 'सक्रिय', 'org.status.suspended': 'निलंबित',
  'ot.pharmacy': 'फ़ार्मेसी', 'ot.hospital': 'अस्पताल', 'ot.ambulance': 'एम्बुलेंस सेवा प्रदाता', 'ot.nursing_home': 'नर्सिंग होम', 'ot.employer': 'नियोक्ता', 'ot.other': 'अन्य',
  'r.safety_coordinator': 'सुरक्षा समन्वयक', 'r.delivery_coordinator': 'डिलीवरी समन्वयक', 'r.employment_coordinator': 'रोज़गार समन्वयक',
  'r.volunteer': 'स्वयंसेवक', 'r.delivery_worker': 'डिलीवरी कर्मी', 'r.employer': 'नियोक्ता', 'r.pharmacy_staff': 'फ़ार्मेसी कर्मचारी',
  'r.hospital_staff': 'अस्पताल कर्मचारी', 'r.ambulance_staff': 'एम्बुलेंस कर्मचारी', 'r.nursing_home_staff': 'नर्सिंग होम कर्मचारी',
  'notif.title': 'सूचनाएँ', 'notif.none': 'अभी तक कोई सूचना नहीं।', 'notif.markAll': 'सभी को पढ़ा हुआ चिह्नित करें', 'notif.new': 'नया', 'notif.open': 'खोलें', 'notif.read': 'पढ़ा हुआ चिह्नित करें',
  'c.select': 'चुनें…',
};

/** Returns a translate function for the staff area, following the language the person chose. */
export function useStaffText() {
  const { lang } = useI18n();
  const dict: Record<StaffKey, string> = lang === 'bn' ? bn : lang === 'hi' ? hi : en;
  return (k: StaffKey, vars?: Record<string, string | number>): string => {
    const s: string = dict[k] ?? String(k);
    return s.replace(/\{(\w+)\}/g, (_m, name: string) => String(vars?.[name] ?? ''));
  };
}

export interface StaffMe { super_admin: boolean; roles: { role: string; organisation_id: string | null }[] }
