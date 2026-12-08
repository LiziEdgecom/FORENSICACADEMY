export type Lesson = { id: string; title: string; description: string; minutes: number; status: 'done' | 'in-progress' | 'planned'; priority: number }
export type Section = { id: string; title: string; description: string; lessons: Lesson[] }
export const initialRoadmap: Section[] = [
  { id: 'forensics', title: 'Computer Forensics', description: 'Základy práce s digitálnymi dôkazmi a forenzným procesom.', lessons: [
    { id: 'forensics-1', title: 'Zásady digitálnej forenziky', description: 'Integrita dôkazov, dokumentácia, opakovateľnosť a reťazec zaistenia.', minutes: 60, status: 'in-progress', priority: 1 },
    { id: 'forensics-2', title: 'Forenzné obrazy a hashovanie', description: 'Bitové kópie, SHA-256 a overovanie integrity pracovnej kópie.', minutes: 75, status: 'planned', priority: 2 },
    { id: 'forensics-3', title: 'Základy práce s Autopsy', description: 'Bezpečná analýza autorizovaného testovacieho obrazu.', minutes: 90, status: 'planned', priority: 3 },
  ] },
  { id: 'systems', title: 'Windows & Linux Internals', description: 'Súborové systémy, artefakty a systémové záznamy.', lessons: [
    { id: 'systems-1', title: 'Súborové systémy NTFS a ext4', description: 'Metadáta, časové pečiatky a štruktúra zväzkov.', minutes: 75, status: 'planned', priority: 4 },
    { id: 'systems-2', title: 'Windows event logs', description: 'Základná orientácia v udalostiach systému Windows.', minutes: 60, status: 'planned', priority: 5 },
  ] },
  { id: 'incident', title: 'Incident Response', description: 'Základy reakcie na incidenty a vyšetrovania koncových zariadení.', lessons: [
    { id: 'incident-1', title: 'Životný cyklus reakcie na incident', description: 'Príprava, identifikácia, zadržanie, obnova a poučenia.', minutes: 60, status: 'planned', priority: 6 },
  ] },
  { id: 'soc', title: 'SOC & Security Operations', description: 'Základy monitorovania bezpečnosti a práce v SOC.', lessons: [] },
  { id: 'security', title: 'Cybersecurity Fundamentals', description: 'Základné bezpečnostné princípy a sieťové základy.', lessons: [
    { id: 'security-1', title: 'Základy sietí a bezpečnostných protokolov', description: 'TCP/IP, DNS, HTTP(S) a bežné bezpečnostné pojmy.', minutes: 60, status: 'planned', priority: 7 },
  ] },
  { id: 'disk', title: 'Disk & File System Forensics', description: 'Obrazové kópie diskov a forenzná analýza súborových systémov.', lessons: [] },
  { id: 'recovery', title: 'Data Recovery', description: 'Bezpečné základy obnovy dát na testovacích médiách.', lessons: [] },
  { id: 'android', title: 'Mobile Forensics – Android', description: 'Android artefakty a autorizované testovacie zariadenia.', lessons: [] },
  { id: 'ios', title: 'Mobile Forensics – iOS', description: 'iOS zálohy, artefakty a metodické limity analýzy.', lessons: [] },
  { id: 'crypto', title: 'Password Recovery & Cryptography', description: 'Kryptografické základy a etické obnovovanie hesiel.', lessons: [] },
  { id: 'memory', title: 'Memory Forensics', description: 'Zachytenie a analýza volatilnej pamäte v laboratóriu.', lessons: [] },
  { id: 'network', title: 'Network Forensics', description: 'Analýza sieťovej prevádzky a autorizovaných PCAP datasetov.', lessons: [] },
  { id: 'hardware', title: 'Hardware Forensics', description: 'Základy zaistenia a dokumentácie hardvéru.', lessons: [] },
  { id: 'image', title: 'Image Forensics', description: 'Metadáta, integrita a analýza digitálnych obrazových súborov.', lessons: [] },
  { id: 'video', title: 'Video & CCTV Forensics', description: 'Metadáta, časové osi a limity práce s videozáznamom.', lessons: [] },
  { id: 'audio', title: 'Audio Forensics', description: 'Základy dokumentácie a technickej analýzy zvuku.', lessons: [] },
  { id: 'deepfake', title: 'Deepfake & Multimedia Authentication', description: 'Overovanie autenticity multimédií a práca s neistotou.', lessons: [] },
  { id: 'malware', title: 'Malware Analysis', description: 'Bezpečná statická a dynamická analýza v izolovanom laboratóriu.', lessons: [] },
  { id: 'osint', title: 'OSINT', description: 'Zodpovedný zber a dokumentácia verejne dostupných informácií.', lessons: [] },
  { id: 'automation', title: 'Python & PowerShell Automation', description: 'Skripty na opakovateľné spracovanie forenzných úloh.', lessons: [] },
  { id: 'law', title: 'Slovenská legislatíva a znalecká činnosť', description: 'Štúdium právneho rámca a zásad znaleckej práce.', lessons: [] },
  { id: 'cases', title: 'Praktické kriminalistické prípady', description: 'Simulované prípady na vlastných alebo verejných datasetoch.', lessons: [] },
]
export const navItems = ['Prehľad', 'Roadmapa', 'Študijný denník', 'Poznámky', 'Nastavenia']
