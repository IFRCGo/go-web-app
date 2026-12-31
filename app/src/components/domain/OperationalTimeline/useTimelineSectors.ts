import { useTranslation } from '@ifrc-go/ui/hooks';

import { type TimelineSector } from './types';

import i18n from './i18n.json';

const TOOLBOX_URL = 'https://ifrcorg.sharepoint.com/:f:/r/sites/IFRCSharing/Shared%20Documents/GLOBAL%20SURGE/Operational%20Toolbox';

// NOTE: the content comes from the "Ops Toolbox Content" sheet maintained by
// the IFRC surge team. "Closure" and "Ongoing" in the sheet both run up to the
// last phase. Sectors with neither resources nor a timeline are left out,
// and so are the actions without a link.
function useTimelineSectors(): TimelineSector[] {
    const strings = useTranslation(i18n);

    return [
        {
            id: 'cea',
            label: strings.sectorCea,
            description: strings.sectorCeaDescription,
            url: `${TOOLBOX_URL}/CEA?csf=1&web=1&e=XX2MRS`,
            bars: [
                {
                    id: 'cea-pre',
                    label: strings.preparednessLabel,
                    startPhase: 'pre_disaster',
                    endPhase: 'pre_disaster',
                    description: strings.preparednessDescription,
                    documents: [
                        {
                            label: strings.openResourceLabel,
                            url: `${TOOLBOX_URL}/CEA/0.%20PRE-DISASTER?csf=1&web=1&e=oGl66K`,
                        },
                    ],
                },
                {
                    id: 'cea-1',
                    label: strings.barCea1,
                    startPhase: 'w1',
                    endPhase: 'w2',
                    description: strings.barCea1Description,
                    documents: [
                        {
                            label: strings.openResourceLabel,
                            url: `${TOOLBOX_URL}/CEA/W1-2.%20Identify%20a%20CEA%20surge%20focal%20point%20(NS,%20IFRC%20or%20PNS)?csf=1&web=1&e=hKNgjT`,
                        },
                    ],
                },
                {
                    id: 'cea-2',
                    label: strings.barCea2,
                    startPhase: 'w2',
                    endPhase: 'w4',
                    description: strings.barCea2Description,
                    documents: [
                        {
                            label: strings.openResourceLabel,
                            url: `${TOOLBOX_URL}/CEA/W2-W4.%20Brief%20staff%20and%20volunteers%20on%20CEA%20requirements%20%E2%80%93%20inc.%20assessment%20teams?csf=1&web=1&e=gCVNx9`,
                        },
                    ],
                },
                {
                    id: 'cea-3',
                    label: strings.barCea3,
                    startPhase: 'w2',
                    endPhase: 'month_5_12',
                    description: strings.barCea3Description,
                    documents: [
                        {
                            label: strings.openResourceLabel,
                            url: `${TOOLBOX_URL}/CEA/W2-M12.%20Regularly%20share%20information%20with%20communities%20about%20the%20response?csf=1&web=1&e=rKo84d`,
                        },
                    ],
                },
                {
                    id: 'cea-4',
                    label: strings.barCea4,
                    startPhase: 'w3',
                    endPhase: 'month_5_12',
                    description: strings.barCea4Description,
                    documents: [
                        {
                            label: strings.openResourceLabel,
                            url: `${TOOLBOX_URL}/CEA/W3-M12%20Establish%20approaches%20for%20community%20participation%E2%80%8B?csf=1&web=1&e=PmwfVE`,
                        },
                    ],
                },
                {
                    id: 'cea-5',
                    label: strings.barCea5,
                    startPhase: 'w3',
                    endPhase: 'month_5_12',
                    description: strings.barCea5Description,
                    documents: [
                        {
                            label: strings.openResourceLabel,
                            url: `${TOOLBOX_URL}/CEA/W3-M12.%20Set%20up%20a%20community%20feedback%20mechanism.%20Use%20community%20feedback%20to%20inform%20operational%20decisions?csf=1&web=1&e=Nchoao`,
                        },
                    ],
                },
                {
                    id: 'cea-6',
                    label: strings.barCea6,
                    startPhase: 'closure',
                    endPhase: 'closure',
                    description: strings.barCea6Description,
                    documents: [
                        {
                            label: strings.openResourceLabel,
                            url: `${TOOLBOX_URL}/CEA/Clousure%26Transition.%20Discuss%20response%20closure%20with%20communities?csf=1&web=1&e=83cErz`,
                        },
                    ],
                },
                {
                    id: 'cea-7',
                    label: strings.barCea7,
                    startPhase: 'closure',
                    endPhase: 'closure',
                    description: strings.barCea7Description,
                    documents: [
                        {
                            label: strings.openResourceLabel,
                            url: `${TOOLBOX_URL}/CEA/Clousure%26Transition.%20Support%20NS%20long-term%20CEA%20plan?csf=1&web=1&e=BcCXQd`,
                        },
                    ],
                },
            ],
        },
        {
            id: 'communications',
            label: strings.sectorCommunications,
            description: strings.sectorCommunicationsDescription,
            url: `${TOOLBOX_URL}/COMMUNICATIONS?csf=1&web=1&e=rlzExf`,
            bars: [
                {
                    id: 'communications-pre',
                    label: strings.preparednessLabel,
                    startPhase: 'pre_disaster',
                    endPhase: 'pre_disaster',
                    description: strings.preparednessDescription,
                    documents: [
                        {
                            label: strings.openResourceLabel,
                            url: `${TOOLBOX_URL}/COMMUNICATIONS/0.%20Pre-disaster?csf=1&web=1&e=LZo8QA`,
                        },
                    ],
                },
                {
                    id: 'communications-1',
                    label: strings.barCommunications1,
                    startPhase: 'w1',
                    endPhase: 'w2',
                    description: strings.barCommunications1Description,
                    documents: [
                        {
                            label: strings.openResourceLabel,
                            url: `${TOOLBOX_URL}/COMMUNICATIONS/W1-W2.%20Identify%20spokesperson%20in%20country,%20at%20regional%20and%20global%20level?csf=1&web=1&e=Z7aaVL`,
                        },
                    ],
                },
                {
                    id: 'communications-2',
                    label: strings.barCommunications2,
                    startPhase: 'w1',
                    endPhase: 'w2',
                    description: strings.barCommunications2Description,
                    documents: [
                        {
                            label: strings.openResourceLabel,
                            url: `${TOOLBOX_URL}/COMMUNICATIONS/W1-W2.%20Issue%20press%20release%20focusing%20on%20humanitarian%20needs%20and%20RCRC%20response?csf=1&web=1&e=eX52Ka`,
                        },
                    ],
                },
                {
                    id: 'communications-3',
                    label: strings.barCommunications3,
                    startPhase: 'w1',
                    endPhase: 'w3',
                    description: strings.barCommunications3Description,
                    documents: [
                        {
                            label: strings.openResourceLabel,
                            url: `${TOOLBOX_URL}/COMMUNICATIONS/W1-W3.%20Define%20key%20messages%20and%20reactive%20lines%20%E2%80%8B?csf=1&web=1&e=fcOYJw`,
                        },
                    ],
                },
                {
                    id: 'communications-4',
                    label: strings.barCommunications4,
                    startPhase: 'w1',
                    endPhase: 'w4',
                    description: strings.barCommunications4Description,
                    documents: [
                        {
                            label: strings.openResourceLabel,
                            url: `${TOOLBOX_URL}/COMMUNICATIONS/W3-W4.%20Develop%20communications%20plans%20and%20strategy?csf=1&web=1&e=47vgu8`,
                        },
                    ],
                },
                {
                    id: 'communications-5',
                    label: strings.barCommunications5,
                    startPhase: 'w1',
                    endPhase: 'month_5_12',
                    description: strings.barCommunications5Description,
                    documents: [
                        {
                            label: strings.openResourceLabel,
                            url: `${TOOLBOX_URL}/COMMUNICATIONS/W1-M12.%20Gather%20communication%20materials%20and%20ensure%20proper%20dissemination?csf=1&web=1&e=IpSp4H`,
                        },
                    ],
                },
                {
                    id: 'communications-6',
                    label: strings.barCommunications6,
                    startPhase: 'w1',
                    endPhase: 'month_5_12',
                    description: strings.barCommunications6Description,
                    documents: [
                        {
                            label: strings.openResourceLabel,
                            url: `${TOOLBOX_URL}/COMMUNICATIONS/W1-M12.%20Media%20and%20social%20media%20listening%20and%20monitoring?csf=1&web=1&e=IyaT0e`,
                        },
                    ],
                    isEmpty: true,
                },
            ],
        },
        {
            id: 'coordination',
            label: strings.sectorCoordination,
            description: strings.sectorCoordinationDescription,
            bars: [
                {
                    id: 'coordination-pre',
                    label: strings.preparednessLabel,
                    startPhase: 'pre_disaster',
                    endPhase: 'pre_disaster',
                    description: strings.preparednessDescription,
                    documents: [
                        {
                            label: strings.openResourceLabel,
                            url: `${TOOLBOX_URL}/COORDINATION/0.%20Pre-Disaster?csf=1&web=1&e=LP7q61`,
                        },
                    ],
                    isEmpty: true,
                },
                {
                    id: 'coordination-2',
                    label: strings.barCoordination2,
                    startPhase: 'w1',
                    endPhase: 'w1',
                    description: strings.barCoordination2Description,
                    documents: [
                        {
                            label: strings.openResourceLabel,
                            url: `${TOOLBOX_URL}/COORDINATION/W1.%20Activate%20Shelter%20Cluster%20(if%20applicable)?csf=1&web=1&e=RTIHGu`,
                        },
                    ],
                    isEmpty: true,
                },
                {
                    id: 'coordination-3',
                    label: strings.barCoordination3,
                    startPhase: 'w1',
                    endPhase: 'w1',
                    description: strings.barCoordination3Description,
                    documents: [
                        {
                            label: strings.openResourceLabel,
                            url: 'https://ifrcorg.sharepoint.com/:b:/r/sites/IFRCSharing/Shared%20Documents/GLOBAL%20SURGE/Operational%20Toolbox/COORDINATION/W1.%20Hold%20Mini%20Summit/Mini-Summit%20guidance%20note%20check%20list.pdf?csf=1&web=1&e=h1ETud',
                        },
                    ],
                },
                {
                    id: 'coordination-4',
                    label: strings.barCoordination4,
                    startPhase: 'w1',
                    endPhase: 'w1',
                    description: strings.barCoordination4Description,
                    documents: [
                        {
                            label: strings.openResourceLabel,
                            url: `${TOOLBOX_URL}/COORDINATION/W1.%20Joint%20Statement?csf=1&web=1&e=4T3TYG`,
                        },
                    ],
                    isEmpty: true,
                },
                {
                    id: 'coordination-5',
                    label: strings.barCoordination5,
                    startPhase: 'w1',
                    endPhase: 'w2',
                    description: strings.barCoordination5Description,
                    documents: [
                        {
                            label: strings.openResourceLabel,
                            url: `${TOOLBOX_URL}/COORDINATION/W1-W2.%20Create%20external%20coordination%20engagement%20plan?csf=1&web=1&e=gCAxXp`,
                        },
                    ],
                },
                {
                    id: 'coordination-6',
                    label: strings.barCoordination6,
                    startPhase: 'w1',
                    endPhase: 'w2',
                    description: strings.barCoordination6Description,
                    documents: [
                        {
                            label: strings.openResourceLabel,
                            url: `${TOOLBOX_URL}/COORDINATION/W1-W2.%20Establish%20in%20country%20membership%20coordination%20structure%20%E2%80%8B?csf=1&web=1&e=IjC7rM`,
                        },
                    ],
                },
                {
                    id: 'coordination-7',
                    label: strings.barCoordination7,
                    startPhase: 'w3',
                    endPhase: 'w4',
                    description: strings.barCoordination7Description,
                    documents: [
                        {
                            label: strings.openResourceLabel,
                            url: `${TOOLBOX_URL}/COORDINATION/W3-W4.%20Establish%20Federation%20wide%20approach%20and%20response%20plan?csf=1&web=1&e=5G9vPw`,
                        },
                    ],
                },
                {
                    id: 'coordination-8',
                    label: strings.barCoordination8,
                    startPhase: 'w1',
                    endPhase: 'month_2',
                    description: strings.barCoordination8Description,
                    documents: [
                        {
                            label: strings.openResourceLabel,
                            url: `${TOOLBOX_URL}/COORDINATION/w1-m2%20Establish%20%26%20Revise%20Movement%20Coordination%20Framework?csf=1&web=1&e=YQLSc3`,
                        },
                    ],
                },
                {
                    id: 'coordination-9',
                    label: strings.barCoordination9,
                    startPhase: 'w1',
                    endPhase: 'month_2',
                    description: strings.barCoordination9Description,
                    documents: [
                        {
                            label: strings.openResourceLabel,
                            url: `${TOOLBOX_URL}/COORDINATION/W1-M2.%20Establish%20internal%20coordination%20mechanisms%20as%20per%20Emergency%20Response%20Framework%20(ERF)?csf=1&web=1&e=YlIpFg`,
                        },
                    ],
                },
                {
                    id: 'coordination-10',
                    label: strings.barCoordination10,
                    startPhase: 'w2',
                    endPhase: 'month_4',
                    documents: [
                        {
                            label: strings.openResourceLabel,
                            url: `${TOOLBOX_URL}/COORDINATION/W2-M4%20Hold%20in%20country%20Movement%20coordination%20meetings?csf=1&web=1&e=de7ueO`,
                        },
                    ],
                    isEmpty: true,
                },
                {
                    id: 'coordination-11',
                    label: strings.barCoordination11,
                    startPhase: 'w3',
                    endPhase: 'month_4',
                    description: strings.barCoordination11Description,
                    documents: [
                        {
                            label: strings.openResourceLabel,
                            url: `${TOOLBOX_URL}/COORDINATION/W3-M4%20Engage%20in%20established,%20relevant%20external%20coordination%20mechanisms?csf=1&web=1&e=EqMVPE`,
                        },
                    ],
                },
                {
                    id: 'coordination-12',
                    label: strings.barCoordination12,
                    startPhase: 'w4',
                    endPhase: 'month_2',
                    description: strings.barCoordination12Description,
                    documents: [
                        {
                            label: strings.openResourceLabel,
                            url: `${TOOLBOX_URL}/COORDINATION/W4-M2.%20Movement%20picture?csf=1&web=1&e=tep2US`,
                        },
                    ],
                },
            ],
        },
        {
            id: 'cva',
            label: strings.sectorCva,
            description: strings.sectorCvaDescription,
            url: `${TOOLBOX_URL}/CVA?csf=1&web=1&e=5n9dKw`,
            bars: [
                {
                    id: 'cva-pre',
                    label: strings.preparednessLabel,
                    startPhase: 'pre_disaster',
                    endPhase: 'pre_disaster',
                    description: strings.preparednessDescription,
                    documents: [
                        {
                            label: strings.openResourceLabel,
                            url: `${TOOLBOX_URL}/CVA/0.%20Preparedness?csf=1&web=1&e=NJLjTC`,
                        },
                    ],
                },
                {
                    id: 'cva-1',
                    label: strings.barCva1,
                    startPhase: 'w1',
                    endPhase: 'w3',
                    description: strings.barCva1Description,
                    documents: [
                        {
                            label: strings.openResourceLabel,
                            url: `${TOOLBOX_URL}/CVA/W1-W3.%20Assessments?csf=1&web=1&e=tzGwpc`,
                        },
                    ],
                },
                {
                    id: 'cva-2',
                    label: strings.barCva2,
                    startPhase: 'w2',
                    endPhase: 'month_2',
                    description: strings.barCva2Description,
                    documents: [
                        {
                            label: strings.openResourceLabel,
                            url: `${TOOLBOX_URL}/CVA/W2-M2.%20Response%20Analysis?csf=1&web=1&e=hctGfG`,
                        },
                    ],
                },
                {
                    id: 'cva-3',
                    label: strings.barCva3,
                    startPhase: 'w2',
                    endPhase: 'closure',
                    description: strings.barCva3Description,
                    documents: [
                        {
                            label: strings.openResourceLabel,
                            url: `${TOOLBOX_URL}/CVA/W2-Clousure%26Transition.%20Monitoring%20and%20evaluation?csf=1&web=1&e=dtcVq6`,
                        },
                    ],
                },
                {
                    id: 'cva-4',
                    label: strings.barCva4,
                    startPhase: 'month_3',
                    endPhase: 'month_5_12',
                    description: strings.barCva4Description,
                    documents: [
                        {
                            label: strings.openResourceLabel,
                            url: `${TOOLBOX_URL}/CVA/M3-M12.%20Implementation?csf=1&web=1&e=7wFhVQ`,
                        },
                    ],
                },
            ],
        },
        {
            id: 'digital-surge',
            label: strings.sectorDigitalSurge,
            description: strings.sectorDigitalSurgeDescription,
            url: `${TOOLBOX_URL}/DIGITAL%20SURGE?csf=1&web=1&e=pfdYSN`,
            bars: [],
        },
        {
            id: 'green-response',
            label: strings.sectorGreenResponse,
            description: strings.sectorGreenResponseDescription,
            url: `${TOOLBOX_URL}/GREEN%20RESPONSE?csf=1&web=1&e=akEBLH`,
            bars: [
                {
                    id: 'green-response-1',
                    label: strings.barGreenResponse1,
                    startPhase: 'w1',
                    endPhase: 'w4',
                    description: strings.barGreenResponse1Description,
                    documents: [
                        {
                            label: strings.openResourceLabel,
                            url: `${TOOLBOX_URL}/GREEN%20RESPONSE/W1-W4.%20Ensure%20climate%20change%20projections%20%26%20local%20environmental%20risks%20are%20considered%20in%20assessments%20%26%20planning%20%20%20%20%20%20%20%20%20%20%20%20%20%E2%80%8B%20%20Encourage%20sector%20leads%20to%20plan%20for%20%27green%27%20innovations%20and%20solutions?csf=1&web=1&e=7EgKcQ`,
                        },
                    ],
                },
                {
                    id: 'green-response-2',
                    label: strings.barGreenResponse2,
                    startPhase: 'month_2',
                    endPhase: 'month_3',
                    description: strings.barGreenResponse2Description,
                    documents: [
                        {
                            label: strings.openResourceLabel,
                            url: `${TOOLBOX_URL}/GREEN%20RESPONSE/M2-M3%20Conduct%20Environmental%20Screening?csf=1&web=1&e=sG1Enf`,
                        },
                    ],
                },
                {
                    id: 'green-response-3',
                    label: strings.barGreenResponse3,
                    startPhase: 'month_2',
                    endPhase: 'month_4',
                    description: strings.barGreenResponse3Description,
                    documents: [
                        {
                            label: strings.openResourceLabel,
                            url: `${TOOLBOX_URL}/GREEN%20RESPONSE/M2-M4.%20Take%20steps%20to%20reduce%20environmental%20footprint%20of%20offices,%20warehouses,%20logistics%20and%20supply%20chain%20etc%20by%20energy%20efficiency,%20clean%20energy,%20reduce%20%26%20manage%20waste,%20sustainable%20procurement%20etc?csf=1&web=1&e=3mWA7k`,
                        },
                    ],
                },
                {
                    id: 'green-response-4',
                    label: strings.barGreenResponse4,
                    startPhase: 'month_4',
                    endPhase: 'month_5_12',
                    description: strings.barGreenResponse4Description,
                    documents: [
                        {
                            label: strings.openResourceLabel,
                            url: `${TOOLBOX_URL}/GREEN%20RESPONSE/M4-M12%20Integrate%20awareness%20raising%20and%20behaviour%20change%20key%20messages%20into%20relevant%20activities,%20to%20encourage%20positive%20environmental%20practices%20in%20communities?csf=1&web=1&e=qmLRAs`,
                        },
                    ],
                },
                {
                    id: 'green-response-5',
                    label: strings.barGreenResponse5,
                    startPhase: 'closure',
                    endPhase: 'closure',
                    description: strings.barGreenResponse5Description,
                    documents: [
                        {
                            label: strings.openResourceLabel,
                            url: `${TOOLBOX_URL}/GREEN%20RESPONSE/Clousure%26Transition.%20Build%20on%20successes%20and%20encourage%20NS%20to%20consider%20a%20new%20or%20updated%20Environmental%20and,or%20Climate%20Policy?csf=1&web=1&e=8M42Y7`,
                        },
                    ],
                },
            ],
        },
        {
            id: 'health',
            label: strings.sectorHealth,
            description: strings.sectorHealthDescription,
            bars: [
                {
                    id: 'health-pre',
                    label: strings.preparednessLabel,
                    startPhase: 'pre_disaster',
                    endPhase: 'pre_disaster',
                    description: strings.preparednessDescription,
                    documents: [
                        {
                            label: strings.openResourceLabel,
                            url: `${TOOLBOX_URL}/HEALTH/0.%20Pre-Disaster?csf=1&web=1&e=qpIKw3`,
                        },
                    ],
                    isEmpty: true,
                },
                {
                    id: 'health-1',
                    label: strings.barHealth1,
                    startPhase: 'w1',
                    endPhase: 'w1',
                    description: strings.barHealth1Description,
                    documents: [
                        {
                            label: strings.openResourceLabel,
                            url: `${TOOLBOX_URL}/HEALTH/1.%20W1.%20Identify%20HR,%20ERU,%20and%20technical%20expertise%20needed%20to%20meet%20health%20gaps?csf=1&web=1&e=Cb3AM6`,
                        },
                    ],
                },
                {
                    id: 'health-2',
                    label: strings.barHealth2,
                    startPhase: 'w1',
                    endPhase: 'w2',
                    description: strings.barHealth2Description,
                    documents: [
                        {
                            label: strings.openResourceLabel,
                            url: `${TOOLBOX_URL}/HEALTH/2.%20W1-W2.%20Conduct%20health%20assessment,%20identify%20response%20gaps%20and%20RCRC%20health%20capacities?csf=1&web=1&e=UV6b61`,
                        },
                    ],
                },
                {
                    id: 'health-3',
                    label: strings.barHealth3,
                    startPhase: 'w1',
                    endPhase: 'month_2',
                    description: strings.barHealth3Description,
                    documents: [
                        {
                            label: strings.openResourceLabel,
                            url: `${TOOLBOX_URL}/HEALTH/3.%20W1-M2.%20Adapt%20and%20scale%20up%20existing%20health%20services%20and%20implement%20new%20health%20programming%20adapted%20to%20emergency%20needs?csf=1&web=1&e=HynpUm`,
                        },
                    ],
                },
                {
                    id: 'health-4',
                    label: strings.barHealth4,
                    startPhase: 'w1',
                    endPhase: 'month_5_12',
                    description: strings.barHealth4Description,
                    documents: [
                        {
                            label: strings.openResourceLabel,
                            url: `${TOOLBOX_URL}/HEALTH/4.%20W1-M5.%20Data%20collection,%20quality%20assurance,%20M%26E%20and%20KPIs?csf=1&web=1&e=b17wv2`,
                        },
                    ],
                },
                {
                    id: 'health-5',
                    label: strings.barHealth5,
                    startPhase: 'month_3',
                    endPhase: 'month_5_12',
                    description: strings.barHealth5Description,
                    documents: [
                        {
                            label: strings.openResourceLabel,
                            url: `${TOOLBOX_URL}/HEALTH/5.%20M3-M5.%20Transition%20to%20long-term%20health%20approach%20(recovery%20or%20sustained%20response)?csf=1&web=1&e=Jc386Y`,
                        },
                    ],
                },
            ],
        },
        {
            id: 'humanitarian-diplomacy',
            label: strings.sectorHumanitarianDiplomacy,
            description: strings.sectorHumanitarianDiplomacyDescription,
            url: `${TOOLBOX_URL}/HUMANITARIAN%20DIPLOMACY?csf=1&web=1&e=XUyWxt`,
            bars: [
                {
                    id: 'humanitarian-diplomacy-pre',
                    label: strings.preparednessLabel,
                    startPhase: 'pre_disaster',
                    endPhase: 'pre_disaster',
                    description: strings.preparednessDescription,
                    documents: [
                        {
                            label: strings.openResourceLabel,
                            url: `${TOOLBOX_URL}/HUMANITARIAN%20DIPLOMACY/0.%20Pre-Disaster?csf=1&web=1&e=qJQIGI`,
                        },
                    ],
                },
                {
                    id: 'humanitarian-diplomacy-1',
                    label: strings.barHumanitarianDiplomacy1,
                    startPhase: 'w1',
                    endPhase: 'month_4',
                    description: strings.barHumanitarianDiplomacy1Description,
                    documents: [
                        {
                            label: strings.openResourceLabel,
                            url: `${TOOLBOX_URL}/HUMANITARIAN%20DIPLOMACY/W1-M4.%20Develop%26Update%20stakeholders%20mapping%20and%20engagement%20plan?csf=1&web=1&e=I8Nl5h`,
                        },
                    ],
                },
                {
                    id: 'humanitarian-diplomacy-2',
                    label: strings.barHumanitarianDiplomacy2,
                    startPhase: 'w1',
                    endPhase: 'month_5_12',
                    description: strings.barHumanitarianDiplomacy2Description,
                    documents: [
                        {
                            label: strings.openResourceLabel,
                            url: `${TOOLBOX_URL}/HUMANITARIAN%20DIPLOMACY/W1-M5.%20Develop%26Update%20Key%20messages%20on%20identified%20issues?csf=1&web=1&e=QMqxMk`,
                        },
                    ],
                },
                {
                    id: 'humanitarian-diplomacy-3',
                    label: strings.barHumanitarianDiplomacy3,
                    startPhase: 'w2',
                    endPhase: 'w3',
                    description: strings.barHumanitarianDiplomacy3Description,
                    documents: [
                        {
                            label: strings.openResourceLabel,
                            url: `${TOOLBOX_URL}/HUMANITARIAN%20DIPLOMACY/W2-W3%20Develop%20trackers%20of%20positions%20and%20%20engagements?csf=1&web=1&e=EdFtxo`,
                        },
                    ],
                },
                {
                    id: 'humanitarian-diplomacy-4',
                    label: strings.barHumanitarianDiplomacy4,
                    startPhase: 'w3',
                    endPhase: 'w4',
                    description: strings.barHumanitarianDiplomacy4Description,
                    documents: [
                        {
                            label: strings.openResourceLabel,
                            url: `${TOOLBOX_URL}/HUMANITARIAN%20DIPLOMACY/W3-W4%20Set%20up%20an%20HD%20support%20group%20(Coordination)?csf=1&web=1&e=Vsyheg`,
                        },
                    ],
                },
            ],
        },
        {
            id: 'idl',
            label: strings.sectorIdl,
            description: strings.sectorIdlDescription,
            url: `${TOOLBOX_URL}/IDL?csf=1&web=1&e=F7kY5r`,
            bars: [
                {
                    id: 'idl-pre',
                    label: strings.preparednessLabel,
                    startPhase: 'pre_disaster',
                    endPhase: 'pre_disaster',
                    description: strings.preparednessDescription,
                    documents: [
                        {
                            label: strings.openResourceLabel,
                            url: `${TOOLBOX_URL}/IDL/0.%20Pre-Disaster?csf=1&web=1&e=4Ma9n5`,
                        },
                    ],
                },
                {
                    id: 'idl-1',
                    label: strings.barIdl1,
                    startPhase: 'w1',
                    endPhase: 'w1',
                    description: strings.barIdl1Description,
                    documents: [
                        {
                            label: strings.openResourceLabel,
                            url: `${TOOLBOX_URL}/IDL/W1.%20Request%20humanitarian%20access%20to%20authorities?csf=1&web=1&e=kqD5CO`,
                        },
                    ],
                },
                {
                    id: 'idl-2',
                    label: strings.barIdl2,
                    startPhase: 'w1',
                    endPhase: 'w4',
                    description: strings.barIdl2Description,
                    documents: [
                        {
                            label: strings.openResourceLabel,
                            url: `${TOOLBOX_URL}/IDL/W1-W4.%20Develop%20IDRL%20factsheet%20to%20inform%20log%20and%20operations%20and%20keep%20updating?csf=1&web=1&e=LM2r4C`,
                        },
                    ],
                },
            ],
        },
        {
            id: 'im',
            label: strings.sectorIm,
            description: strings.sectorImDescription,
            bars: [
                {
                    id: 'im-pre',
                    label: strings.preparednessLabel,
                    startPhase: 'pre_disaster',
                    endPhase: 'pre_disaster',
                    description: strings.preparednessDescription,
                    documents: [
                        {
                            label: strings.openResourceLabel,
                            url: 'https://ifrcorg.sharepoint.com/:f:/s/IFRCSharing/IgDXQ5wwvt9gSJyp6JGyNj1XAUmK3BaNLanxHogSwUK3TPA?e=WW1Tca',
                        },
                    ],
                },
                {
                    id: 'im-1',
                    label: strings.barIm1,
                    startPhase: 'w1',
                    endPhase: 'w4',
                    description: strings.barIm1Description,
                    documents: [
                        {
                            label: strings.openResourceLabel,
                            url: 'https://rcrcsims.org/',
                        },
                    ],
                },
                {
                    id: 'im-2',
                    label: strings.barIm2,
                    startPhase: 'w1',
                    endPhase: 'month_5_12',
                    description: strings.barIm2Description,
                    documents: [
                        {
                            label: strings.openResourceLabel,
                            url: 'https://ifrcorg.sharepoint.com/:b:/s/IFRCSharing/IQBBQo2ZS89nQYrRB5QivJ0JATuxfva-_vs8AWVWcWC2hy0?e=ZjyfpW',
                        },
                    ],
                },
                {
                    id: 'im-3',
                    label: strings.barIm3,
                    startPhase: 'w1',
                    endPhase: 'month_5_12',
                    description: strings.barIm3Description,
                    documents: [
                        {
                            label: strings.openResourceLabel,
                            url: 'https://ifrcorg.sharepoint.com/:f:/s/IFRCSharing/IgC9qvOPad3nSau1CNqqIEHtAYe8xf4BbOQKiz0KnOlpNbk?e=b2RMvV',
                        },
                    ],
                },
                {
                    id: 'im-4',
                    label: strings.barIm4,
                    startPhase: 'w2',
                    endPhase: 'w4',
                    description: strings.barIm4Description,
                    documents: [
                        {
                            label: strings.openResourceLabel,
                            url: 'https://ifrcorg.sharepoint.com/:f:/s/IFRCSharing/IgDYkaqlPKt4TZg5CsQpYtq1Afi_Nr7x_DJCIhYLpfksejw?e=AhxMTC',
                        },
                    ],
                },
                {
                    id: 'im-5',
                    label: strings.barIm5,
                    startPhase: 'w2',
                    endPhase: 'w4',
                    description: strings.barIm5Description,
                    documents: [
                        {
                            label: strings.openResourceLabel,
                            url: 'https://movement-coordination.org/',
                        },
                    ],
                },
            ],
        },
        {
            id: 'logistics',
            label: strings.sectorLogistics,
            description: strings.sectorLogisticsDescription,
            url: `${TOOLBOX_URL}/LOGISTICS?csf=1&web=1&e=v7Fb6I`,
            bars: [
                {
                    id: 'logistics-1',
                    label: strings.barLogistics1,
                    startPhase: 'w1',
                    endPhase: 'w1',
                    description: strings.barLogistics1Description,
                    documents: [
                        {
                            label: strings.openResourceLabel,
                            url: `${TOOLBOX_URL}/LOGISTICS/W1.%20LOGISTICS%20ASSESSMENT%20INCLUDING%20INFRASTRUCTURE,%20DAMAGE%20AND%20ACCESS?csf=1&web=1&e=y4uxN2`,
                        },
                    ],
                },
                {
                    id: 'logistics-2',
                    label: strings.barLogistics2,
                    startPhase: 'w1',
                    endPhase: 'w1',
                    description: strings.barLogistics2Description,
                    documents: [
                        {
                            label: strings.openResourceLabel,
                            url: `${TOOLBOX_URL}/LOGISTICS/W1.%20MOBILIZATION%20TABLE%20IN%20PLACE%20%26%20MODIFIED%20AS%20OPERATION%20PROGRESSES?csf=1&web=1&e=TTZcn2`,
                        },
                    ],
                },
                {
                    id: 'logistics-3',
                    label: strings.barLogistics3,
                    startPhase: 'w1',
                    endPhase: 'w1',
                    description: strings.barLogistics3Description,
                    documents: [
                        {
                            label: strings.openResourceLabel,
                            url: `${TOOLBOX_URL}/LOGISTICS/W1.%20SUPPLY%20CHAIN%20REPORTING?csf=1&web=1&e=QLZ96n`,
                        },
                    ],
                },
                {
                    id: 'logistics-4',
                    label: strings.barLogistics4,
                    startPhase: 'w2',
                    endPhase: 'w2',
                    description: strings.barLogistics4Description,
                    documents: [
                        {
                            label: strings.openResourceLabel,
                            url: `${TOOLBOX_URL}/LOGISTICS/W2.%20ANALYZE%20NEEDS%20FOR%20SURGE%20HR%20NEEDS?csf=1&web=1&e=0dsmsY`,
                        },
                    ],
                },
                {
                    id: 'logistics-5',
                    label: strings.barLogistics5,
                    startPhase: 'w2',
                    endPhase: 'w2',
                    description: strings.barLogistics5Description,
                    documents: [
                        {
                            label: strings.openResourceLabel,
                            url: `${TOOLBOX_URL}/LOGISTICS/W2.%20GATHER%20PRELIMINARY%20DATA%20OF%20THE%20NEEDS%20TO%20DEVELOP%20A%20DRAFT%20PROCUREMENT%20PLAN?csf=1&web=1&e=qEXsN3`,
                        },
                    ],
                },
                {
                    id: 'logistics-6',
                    label: strings.barLogistics6,
                    startPhase: 'w2',
                    endPhase: 'w3',
                    description: strings.barLogistics6Description,
                    documents: [
                        {
                            label: strings.openResourceLabel,
                            url: `${TOOLBOX_URL}/LOGISTICS/W2-3.%20SET%20UP%20FLEET%20PLAN%20(INCL.%20IN-COUNTRY%20RESOURCES%20FOR%20CAR%20RENTAL)?csf=1&web=1&e=B8lAql`,
                        },
                    ],
                },
                {
                    id: 'logistics-7',
                    label: strings.barLogistics7,
                    startPhase: 'w2',
                    endPhase: 'w4',
                    description: strings.barLogistics7Description,
                    documents: [
                        {
                            label: strings.openResourceLabel,
                            url: `${TOOLBOX_URL}/LOGISTICS/W2-4.%20CREATE%20LOG%20PLAN%20OF%20ACTION%20(INCL.%20IDENTIFYING%20IMPORT%20OPTIONS%20FOR%20AIR-SEA-ROAD,%20AGENTS,%20WH%26TRANSPORT)?csf=1&web=1&e=RZiOde`,
                        },
                    ],
                },
                {
                    id: 'logistics-8',
                    label: strings.barLogistics8,
                    startPhase: 'w3',
                    endPhase: 'w4',
                    description: strings.barLogistics8Description,
                    documents: [
                        {
                            label: strings.openResourceLabel,
                            url: `${TOOLBOX_URL}/LOGISTICS/W3-4.%20DEVELOP%20A%20PROCUREMENT%20PLAN?csf=1&web=1&e=awvqma`,
                        },
                    ],
                },
                {
                    id: 'logistics-9',
                    label: strings.barLogistics9,
                    startPhase: 'w4',
                    endPhase: 'w4',
                    description: strings.barLogistics9Description,
                    documents: [
                        {
                            label: strings.openResourceLabel,
                            url: `${TOOLBOX_URL}/LOGISTICS/W4.%20REVISE%20PROCUREMENT%20PLAN%20(CONTINUOS%20PROCESS%20BASED%20ON%20THE%20OPERATIONAL%20NEEDS)?csf=1&web=1&e=pvRi3H`,
                        },
                    ],
                },
                {
                    id: 'logistics-10',
                    label: strings.barLogistics10,
                    startPhase: 'w4',
                    endPhase: 'w4',
                    description: strings.barLogistics10Description,
                    documents: [
                        {
                            label: strings.openResourceLabel,
                            url: `${TOOLBOX_URL}/LOGISTICS/W4.%20SET%20UP%20FLEET,%20START%20MOBILIZATION%20OF%20REGIONAL%20FLEET?csf=1&web=1&e=fMYGEt`,
                        },
                    ],
                },
                {
                    id: 'logistics-11',
                    label: strings.barLogistics11,
                    startPhase: 'month_2',
                    endPhase: 'month_4',
                    description: strings.barLogistics11Description,
                    documents: [
                        {
                            label: strings.openResourceLabel,
                            url: `${TOOLBOX_URL}/LOGISTICS/M2-4.%20REVISE%20LOG%20PLAN%20OF%20ACTION%20BASED%20ON%20THE%20LONG-TERM%20OPERATIONAL%20PLAN?csf=1&web=1&e=nxL8ek`,
                        },
                    ],
                },
            ],
        },
        {
            id: 'migration-displacement',
            label: strings.sectorMigrationDisplacement,
            description: strings.sectorMigrationDisplacementDescription,
            url: `${TOOLBOX_URL}/MIGRATION%20%26%20DISPLACEMENT?csf=1&web=1&e=l7AeYo`,
            bars: [
                {
                    id: 'migration-displacement-pre',
                    label: strings.preparednessLabel,
                    startPhase: 'pre_disaster',
                    endPhase: 'pre_disaster',
                    description: strings.preparednessDescription,
                    documents: [
                        {
                            label: strings.openResourceLabel,
                            url: `${TOOLBOX_URL}/MIGRATION%20%26%20DISPLACEMENT/0.%20Pre-crisis?csf=1&web=1&e=a8o81D`,
                        },
                    ],
                },
                {
                    id: 'migration-displacement-1',
                    label: strings.barMigrationDisplacement1,
                    startPhase: 'closure',
                    endPhase: 'closure',
                    description: strings.barMigrationDisplacement1Description,
                    documents: [
                        {
                            label: strings.openResourceLabel,
                            url: `${TOOLBOX_URL}/MIGRATION%20%26%20DISPLACEMENT/10.%20Closure-Transition?csf=1&web=1&e=42Ig8y`,
                        },
                    ],
                },
            ],
        },
        {
            id: 'monitoring-evaluation-reporting',
            label: strings.sectorMonitoringEvaluationReporting,
            description: strings.sectorMonitoringEvaluationReportingDescription,
            url: `${TOOLBOX_URL}/MONITORING,%20EVALUATION%20%26%20REPORTING?csf=1&web=1&e=A0Xmgn`,
            bars: [
                {
                    id: 'monitoring-evaluation-reporting-pre',
                    label: strings.preparednessLabel,
                    startPhase: 'pre_disaster',
                    endPhase: 'pre_disaster',
                    description: strings.preparednessDescription,
                    documents: [
                        {
                            label: strings.openResourceLabel,
                            url: `${TOOLBOX_URL}/MONITORING,%20EVALUATION%20%26%20REPORTING/PRE-DISASTER?csf=1&web=1&e=5apdbA`,
                        },
                    ],
                    isEmpty: true,
                },
                {
                    id: 'monitoring-evaluation-reporting-1',
                    label: strings.barMonitoringEvaluationReporting1,
                    startPhase: 'w1',
                    endPhase: 'w2',
                    description: strings.barMonitoringEvaluationReporting1Description,
                    documents: [
                        {
                            label: strings.openResourceLabel,
                            url: `${TOOLBOX_URL}/MONITORING,%20EVALUATION%20%26%20REPORTING/W1-2.%20Create%20sit%20reps%20every%20two%20days?csf=1&web=1&e=9NzUHx`,
                        },
                    ],
                    isEmpty: true,
                },
                {
                    id: 'monitoring-evaluation-reporting-2',
                    label: strings.barMonitoringEvaluationReporting2,
                    startPhase: 'w3',
                    endPhase: 'w4',
                    description: strings.barMonitoringEvaluationReporting2Description,
                    documents: [
                        {
                            label: strings.openResourceLabel,
                            url: `${TOOLBOX_URL}/MONITORING,%20EVALUATION%20%26%20REPORTING/W3-4.%20Create%20sit%20reps%20weekly?csf=1&web=1&e=93SGOM`,
                        },
                    ],
                    isEmpty: true,
                },
                {
                    id: 'monitoring-evaluation-reporting-3',
                    label: strings.barMonitoringEvaluationReporting3,
                    startPhase: 'w3',
                    endPhase: 'w4',
                    description: strings.barMonitoringEvaluationReporting3Description,
                    documents: [
                        {
                            label: strings.openResourceLabel,
                            url: `${TOOLBOX_URL}/MONITORING,%20EVALUATION%20%26%20REPORTING/W3-4.%20Develop%20Ops%20update%201?csf=1&web=1&e=pmeRgb`,
                        },
                    ],
                    isEmpty: true,
                },
                {
                    id: 'monitoring-evaluation-reporting-4',
                    label: strings.barMonitoringEvaluationReporting4,
                    startPhase: 'w4',
                    endPhase: 'month_2',
                    description: strings.barMonitoringEvaluationReporting4Description,
                    documents: [
                        {
                            label: strings.openResourceLabel,
                            url: `${TOOLBOX_URL}/MONITORING,%20EVALUATION%20%26%20REPORTING/W4-M2.%20Develop%20Monitoring%20and%20Evaluation%20Plan?csf=1&web=1&e=jEQwE2`,
                        },
                    ],
                    isEmpty: true,
                },
                {
                    id: 'monitoring-evaluation-reporting-5',
                    label: strings.barMonitoringEvaluationReporting5,
                    startPhase: 'w4',
                    endPhase: 'month_2',
                    description: strings.barMonitoringEvaluationReporting5Description,
                    documents: [
                        {
                            label: strings.openResourceLabel,
                            url: `${TOOLBOX_URL}/MONITORING,%20EVALUATION%20%26%20REPORTING/W4-M2.%20Develop%20Ops%20update%202?csf=1&web=1&e=g8yyuj`,
                        },
                    ],
                    isEmpty: true,
                },
                {
                    id: 'monitoring-evaluation-reporting-6',
                    label: strings.barMonitoringEvaluationReporting6,
                    startPhase: 'month_2',
                    endPhase: 'month_4',
                    description: strings.barMonitoringEvaluationReporting6Description,
                    documents: [
                        {
                            label: strings.openResourceLabel,
                            url: `${TOOLBOX_URL}/MONITORING,%20EVALUATION%20%26%20REPORTING/M2-M4.%20Create%20indicator%20tracking%20table?csf=1&web=1&e=RfaIab`,
                        },
                    ],
                    isEmpty: true,
                },
                {
                    id: 'monitoring-evaluation-reporting-7',
                    label: strings.barMonitoringEvaluationReporting7,
                    startPhase: 'month_3',
                    endPhase: 'month_4',
                    description: strings.barMonitoringEvaluationReporting7Description,
                    documents: [
                        {
                            label: strings.openResourceLabel,
                            url: `${TOOLBOX_URL}/MONITORING,%20EVALUATION%20%26%20REPORTING/M3-4.%20Conduct%20RTE%E2%80%8B?csf=1&web=1&e=uuj5WC`,
                        },
                    ],
                    isEmpty: true,
                },
                {
                    id: 'monitoring-evaluation-reporting-8',
                    label: strings.barMonitoringEvaluationReporting8,
                    startPhase: 'month_3',
                    endPhase: 'month_4',
                    description: strings.barMonitoringEvaluationReporting8Description,
                    documents: [
                        {
                            label: strings.openResourceLabel,
                            url: `${TOOLBOX_URL}/MONITORING,%20EVALUATION%20%26%20REPORTING/M3-M4.%20Conduct%20Federation-Wide%20reporting?csf=1&web=1&e=z1678V`,
                        },
                    ],
                    isEmpty: true,
                },
                {
                    id: 'monitoring-evaluation-reporting-9',
                    label: strings.barMonitoringEvaluationReporting9,
                    startPhase: 'month_3',
                    endPhase: 'month_4',
                    description: strings.barMonitoringEvaluationReporting9Description,
                    documents: [
                        {
                            label: strings.openResourceLabel,
                            url: `${TOOLBOX_URL}/MONITORING,%20EVALUATION%20%26%20REPORTING/M3-M4.%20Revise%20Monitoring%20and%20Evaluation%20plan?csf=1&web=1&e=07h7UT`,
                        },
                    ],
                    isEmpty: true,
                },
                {
                    id: 'monitoring-evaluation-reporting-10',
                    label: strings.barMonitoringEvaluationReporting10,
                    startPhase: 'month_5_12',
                    endPhase: 'month_5_12',
                    description: strings.barMonitoringEvaluationReporting10Description,
                    documents: [
                        {
                            label: strings.openResourceLabel,
                            url: `${TOOLBOX_URL}/MONITORING,%20EVALUATION%20%26%20REPORTING/M5-M12.%20Communicate%20decisions%20on%20the%20future%20of%20operations%20in%20the%2012-month%20Ops%20update?csf=1&web=1&e=8Zcsh8`,
                        },
                    ],
                    isEmpty: true,
                },
                {
                    id: 'monitoring-evaluation-reporting-11',
                    label: strings.barMonitoringEvaluationReporting11,
                    startPhase: 'closure',
                    endPhase: 'closure',
                    description: strings.barMonitoringEvaluationReporting11Description,
                    documents: [
                        {
                            label: strings.openResourceLabel,
                            url: `${TOOLBOX_URL}/MONITORING,%20EVALUATION%20%26%20REPORTING/Closure-Transition;%20Communicate%20decisions%20on%20the%20future%20of%20%20the%20operation?csf=1&web=1&e=hqruqA`,
                        },
                    ],
                    isEmpty: true,
                },
                {
                    id: 'monitoring-evaluation-reporting-12',
                    label: strings.barMonitoringEvaluationReporting12,
                    startPhase: 'closure',
                    endPhase: 'closure',
                    description: strings.barMonitoringEvaluationReporting12Description,
                    documents: [
                        {
                            label: strings.openResourceLabel,
                            url: `${TOOLBOX_URL}/MONITORING,%20EVALUATION%20%26%20REPORTING/Closure-Transition;%20Use%20the%20template%20in%20the%20case%20of%20a%20final%20report%E2%80%8B?csf=1&web=1&e=uGONfq`,
                        },
                    ],
                    isEmpty: true,
                },
            ],
        },
        {
            id: 'nsd',
            label: strings.sectorNsd,
            description: strings.sectorNsdDescription,
            url: `${TOOLBOX_URL}/NSD?csf=1&web=1&e=zL6jK3`,
            bars: [
                {
                    id: 'nsd-pre',
                    label: strings.preparednessLabel,
                    startPhase: 'pre_disaster',
                    endPhase: 'pre_disaster',
                    description: strings.preparednessDescription,
                    documents: [
                        {
                            label: strings.openResourceLabel,
                            url: `${TOOLBOX_URL}/NSD/0.%20Pre-Disaster?csf=1&web=1&e=30vbvE`,
                        },
                    ],
                },
                {
                    id: 'nsd-1',
                    label: strings.barNsd1,
                    startPhase: 'w1',
                    endPhase: 'w1',
                    description: strings.barNsd1Description,
                    documents: [
                        {
                            label: strings.openResourceLabel,
                            url: `${TOOLBOX_URL}/NSD/W1.%20Mapping%20NSD%20support%20services?csf=1&web=1&e=T8RzpA`,
                        },
                    ],
                },
                {
                    id: 'nsd-2',
                    label: strings.barNsd2,
                    startPhase: 'w1',
                    endPhase: 'w3',
                    description: strings.barNsd2Description,
                    documents: [
                        {
                            label: strings.openResourceLabel,
                            url: `${TOOLBOX_URL}/NSD/W1-W3.%20Run%20NSDiE%20rapid%20review%20and%20assessment?csf=1&web=1&e=Awa9oX`,
                        },
                    ],
                },
                {
                    id: 'nsd-3',
                    label: strings.barNsd3,
                    startPhase: 'w2',
                    endPhase: 'month_5_12',
                    description: strings.barNsd3Description,
                    documents: [
                        {
                            label: strings.openResourceLabel,
                            url: `${TOOLBOX_URL}/NSD/W2-M12.%20Establish%20and%20maintain%20NSD%20Task%20Force%20(steering%20committee,%20working%20group,%20coordination%20group)?csf=1&web=1&e=6012Qq`,
                        },
                    ],
                },
                {
                    id: 'nsd-4',
                    label: strings.barNsd4,
                    startPhase: 'w3',
                    endPhase: 'month_5_12',
                    description: strings.barNsd4Description,
                    documents: [
                        {
                            label: strings.openResourceLabel,
                            url: `${TOOLBOX_URL}/NSD/W3-M12,%20Identify%20and%20implement%20NSD%20priorities,%20develop%20or%20update%20one%20NSD%20plan?csf=1&web=1&e=eMIvMI`,
                        },
                    ],
                },
            ],
        },
        {
            id: 'per',
            label: strings.sectorPer,
            description: strings.sectorPerDescription,
            url: `${TOOLBOX_URL}/PER?csf=1&web=1&e=QGD3lx`,
            bars: [
                {
                    id: 'per-pre',
                    label: strings.preparednessLabel,
                    startPhase: 'pre_disaster',
                    endPhase: 'pre_disaster',
                    description: strings.preparednessDescription,
                    documents: [
                        {
                            label: strings.openResourceLabel,
                            url: `${TOOLBOX_URL}/PER/0.%20Pre-Disaster?csf=1&web=1&e=lose6D`,
                        },
                    ],
                },
                {
                    id: 'per-1',
                    label: strings.barPer1,
                    startPhase: 'w3',
                    endPhase: 'w4',
                    description: strings.barPer1Description,
                    documents: [
                        {
                            label: strings.openResourceLabel,
                            url: `${TOOLBOX_URL}/PER/W3-W4.%20Design%20NS%20response%20capacity%20strengthening%20actions?csf=1&web=1&e=WCyNzp`,
                        },
                    ],
                },
                {
                    id: 'per-2',
                    label: strings.barPer2,
                    startPhase: 'w1',
                    endPhase: 'w2',
                    description: strings.barPer2Description,
                    documents: [
                        {
                            label: strings.openResourceLabel,
                            url: `${TOOLBOX_URL}/PER/W1-W2.%20Analyse%20and%20verify%20NS%20response%20capacity?csf=1&web=1&e=FI3RP2`,
                        },
                    ],
                },
                {
                    id: 'per-3',
                    label: strings.barPer3,
                    startPhase: 'month_2',
                    endPhase: 'month_5_12',
                    description: strings.barPer3Description,
                    documents: [
                        {
                            label: strings.openResourceLabel,
                            url: `${TOOLBOX_URL}/PER/M2-M12.%20Continuous%20monitoring%20of%20NS%20response%20capacity?csf=1&web=1&e=y6ZXaN`,
                        },
                    ],
                },
                {
                    id: 'per-4',
                    label: strings.barPer4,
                    startPhase: 'closure',
                    endPhase: 'closure',
                    description: strings.barPer4Description,
                    documents: [
                        {
                            label: strings.openResourceLabel,
                            url: `${TOOLBOX_URL}/PER/Clousure%26Transition.%20Carry%20out%20operational%20learning%20review?csf=1&web=1&e=BjDBNY`,
                        },
                    ],
                },
            ],
        },
        {
            id: 'safety-security',
            label: strings.sectorSafetySecurity,
            description: strings.sectorSafetySecurityDescription,
            url: `${TOOLBOX_URL}/SAFETY%20%26%20SECURITY?csf=1&web=1&e=pBGHeN`,
            bars: [
                {
                    id: 'safety-security-pre',
                    label: strings.preparednessLabel,
                    startPhase: 'pre_disaster',
                    endPhase: 'pre_disaster',
                    description: strings.preparednessDescription,
                    documents: [
                        {
                            label: strings.openResourceLabel,
                            url: `${TOOLBOX_URL}/SAFETY%20%26%20SECURITY/0.%20Pre-Disaster?csf=1&web=1&e=mjGY4L`,
                        },
                    ],
                    isEmpty: true,
                },
                {
                    id: 'safety-security-1',
                    label: strings.barSafetySecurity1,
                    startPhase: 'w1',
                    endPhase: 'w1',
                    description: strings.barSafetySecurity1Description,
                    documents: [
                        {
                            label: strings.openResourceLabel,
                            url: `${TOOLBOX_URL}/SAFETY%20%26%20SECURITY/W1.%20Security%20Risk%20Assessment?csf=1&web=1&e=ff7cK3`,
                        },
                    ],
                },
                {
                    id: 'safety-security-2',
                    label: strings.barSafetySecurity2,
                    startPhase: 'w1',
                    endPhase: 'w2',
                    description: strings.barSafetySecurity2Description,
                    documents: [
                        {
                            label: strings.openResourceLabel,
                            url: `${TOOLBOX_URL}/SAFETY%20%26%20SECURITY/W1-W2.%20Develop%20Medevac%20plan?csf=1&web=1&e=DeYNjX`,
                        },
                    ],
                },
                {
                    id: 'safety-security-3',
                    label: strings.barSafetySecurity3,
                    startPhase: 'w2',
                    endPhase: 'w4',
                    description: strings.barSafetySecurity3Description,
                    documents: [
                        {
                            label: strings.openResourceLabel,
                            url: `${TOOLBOX_URL}/SAFETY%20%26%20SECURITY/W2-W4.%20Develop%20and%20update%20security%20management%20system%20according%20to%20IFRC%20minimum%20security%20requirement%20(in%20case%20no%20IFRC%20presence%20prior%20to%20disaster)?csf=1&web=1&e=XnNfO9`,
                        },
                    ],
                },
                {
                    id: 'safety-security-4',
                    label: strings.barSafetySecurity4,
                    startPhase: 'month_2',
                    endPhase: 'month_5_12',
                    description: strings.barSafetySecurity4Description,
                    documents: [
                        {
                            label: strings.openResourceLabel,
                            url: `${TOOLBOX_URL}/SAFETY%20%26%20SECURITY/M2-M12.%20Continuously%20monitoring%20of%20security%20situation%20in%20country%20and%20adjust%20accordingly?csf=1&web=1&e=SB2oOp`,
                        },
                    ],
                },
            ],
        },
        {
            id: 'sprm',
            label: strings.sectorSprm,
            description: strings.sectorSprmDescription,
            url: `${TOOLBOX_URL}/SPRM?csf=1&web=1&e=p3Q29W`,
            bars: [
                {
                    id: 'sprm-pre',
                    label: strings.preparednessLabel,
                    startPhase: 'pre_disaster',
                    endPhase: 'pre_disaster',
                    description: strings.preparednessDescription,
                    documents: [
                        {
                            label: strings.openResourceLabel,
                            url: `${TOOLBOX_URL}/SPRM/Pre-disaster?csf=1&web=1&e=GNTqZY`,
                        },
                    ],
                    isEmpty: true,
                },
                {
                    id: 'sprm-1',
                    label: strings.barSprm1,
                    startPhase: 'w1',
                    endPhase: 'w1',
                    description: strings.barSprm1Description,
                    documents: [
                        {
                            label: strings.openResourceLabel,
                            url: `${TOOLBOX_URL}/SPRM/(access)%20W1.%20Create%20RM%20funding%20table?csf=1&web=1&e=UDcXGl`,
                        },
                    ],
                    isEmpty: true,
                },
                {
                    id: 'sprm-2',
                    label: strings.barSprm2,
                    startPhase: 'w1',
                    endPhase: 'w1',
                    description: strings.barSprm2Description,
                    documents: [
                        {
                            label: strings.openResourceLabel,
                            url: `${TOOLBOX_URL}/SPRM/(access)%20W1.%20Schedule%20partners%20calls%20and%20briefings%20to%20present%20EA?csf=1&web=1&e=qud4et`,
                        },
                    ],
                },
                {
                    id: 'sprm-3',
                    label: strings.barSprm3,
                    startPhase: 'w1',
                    endPhase: 'w3',
                    description: strings.barSprm3Description,
                    documents: [
                        {
                            label: strings.openResourceLabel,
                            url: `${TOOLBOX_URL}/SPRM/W1-W3.%20Develop%20RM%20plan%20for%20emergency%20phase?csf=1&web=1&e=DV2MDv`,
                        },
                    ],
                },
                {
                    id: 'sprm-4',
                    label: strings.barSprm4,
                    startPhase: 'w2',
                    endPhase: 'w4',
                    description: strings.barSprm4Description,
                    documents: [
                        {
                            label: strings.openResourceLabel,
                            url: `${TOOLBOX_URL}/SPRM/(access)%20W2-W4.%20Schedule%20partner%20calls%20and%20briefings%20to%20present%20OS?csf=1&web=1&e=woPPba`,
                        },
                    ],
                },
                {
                    id: 'sprm-5',
                    label: strings.barSprm5,
                    startPhase: 'w2',
                    endPhase: 'closure',
                    description: strings.barSprm5Description,
                    documents: [
                        {
                            label: strings.openResourceLabel,
                            url: `${TOOLBOX_URL}/SPRM/(access)%20W2-Transition.%20Manage%20the%20update%20of%20RM%20funding%20table%20and%20pledge%20status?csf=1&web=1&e=FoXblQ`,
                        },
                    ],
                },
                {
                    id: 'sprm-6',
                    label: strings.barSprm6,
                    startPhase: 'w2',
                    endPhase: 'closure',
                    description: strings.barSprm6Description,
                    documents: [
                        {
                            label: strings.openResourceLabel,
                            url: `${TOOLBOX_URL}/SPRM/(access)%20W2-Transition.%20Support%20the%20appeal%20and%20operations%20manager%20to%20monitor%20pledges,%20donor%20requirements%20and%20interest?csf=1&web=1&e=EEv9fS`,
                        },
                    ],
                },
                {
                    id: 'sprm-7',
                    label: strings.barSprm7,
                    startPhase: 'month_2',
                    endPhase: 'closure',
                    description: strings.barSprm7Description,
                    documents: [
                        {
                            label: strings.openResourceLabel,
                            url: `${TOOLBOX_URL}/SPRM/M2-Transition.%20Schedule%20regular%20partners%20calls%20and%20briefings%20to%20update%20EA%20and%20OS%20revisions?csf=1&web=1&e=B6wWMO`,
                        },
                    ],
                },
                {
                    id: 'sprm-8',
                    label: strings.barSprm8,
                    startPhase: 'month_2',
                    endPhase: 'month_5_12',
                    description: strings.barSprm8Description,
                    documents: [
                        {
                            label: strings.openResourceLabel,
                            url: `${TOOLBOX_URL}/SPRM/M3-M12.%20Update%20RM%20Plan%20and%20Strategy%20regularly?csf=1&web=1&e=HirHGn`,
                        },
                    ],
                },
            ],
        },
        {
            id: 'hr',
            label: strings.sectorHr,
            description: strings.sectorHrDescription,
            url: `${TOOLBOX_URL}/SURGE%20%26%20HR?csf=1&web=1&e=JQPyPf`,
            bars: [
                {
                    id: 'hr-1',
                    label: strings.barHr1,
                    startPhase: 'w1',
                    endPhase: 'month_4',
                    description: strings.barHr1Description,
                    documents: [
                        {
                            label: strings.openResourceLabel,
                            url: `${TOOLBOX_URL}/SURGE%20%26%20HR/W2-M12.%20Workforce%20planning%20%26%20identifying%20HR%20priorities%20with%20NS?csf=1&web=1&e=1gsLL9`,
                        },
                    ],
                },
                {
                    id: 'hr-2',
                    label: strings.barHr2,
                    startPhase: 'w1',
                    endPhase: 'month_3',
                    description: strings.barHr2Description,
                    documents: [
                        {
                            label: strings.openResourceLabel,
                            url: 'https://ifrcorg.sharepoint.com/:f:/s/IFRCSharing/IgAsWgIsm4RERbD9Z2EPhe__AQnucrEwDz-9GppJgCxmzTI?e=GTh9LH',
                        },
                    ],
                },
                {
                    id: 'hr-3',
                    label: strings.barHr3,
                    startPhase: 'w2',
                    endPhase: 'closure',
                    description: strings.barHr3Description,
                    documents: [
                        {
                            label: strings.openResourceLabel,
                            url: `${TOOLBOX_URL}/SURGE%20%26%20HR/W3-M2.%20Staff%20recruitment%20%26%20contracting%20approaches?csf=1&web=1&e=kjdfoj`,
                        },
                    ],
                },
                {
                    id: 'hr-4',
                    label: strings.barHr4,
                    startPhase: 'w4',
                    endPhase: 'closure',
                    description: strings.barHr4Description,
                    documents: [
                        {
                            label: strings.openResourceLabel,
                            url: 'https://ifrcorg.sharepoint.com/:f:/s/IFRCSharing/IgAwVzUe1gNTSLPOz_paArbFAZCab_myApUn66m0WWEFCHw?e=IcS1PI',
                        },
                    ],
                },
                {
                    id: 'hr-5',
                    label: strings.barHr5,
                    startPhase: 'w1',
                    endPhase: 'closure',
                    description: strings.barHr5Description,
                    documents: [
                        {
                            label: strings.endOfMissionLabel,
                            url: `${TOOLBOX_URL}/SURGE%20%26%20HR/M2-Transition.%20Complete%20End%20of%20Mission%20(EOM)%20requirements?csf=1&web=1&e=pm7kep`,
                        },
                        {
                            label: strings.inductionLabel,
                            url: `${TOOLBOX_URL}/SURGE%20%26%20HR/M3-M4.%20Inductions%20%26%20onboarding?csf=1&web=1&e=OzkXlw`,
                        },
                    ],
                },
                {
                    id: 'hr-6',
                    label: strings.barHr6,
                    startPhase: 'w1',
                    endPhase: 'closure',
                    description: strings.barHr6Description,
                    documents: [
                        {
                            label: strings.openResourceLabel,
                            url: `${TOOLBOX_URL}/SURGE%20%26%20HR/W1-Transition.%20Managing%20staff%20well-being?csf=1&web=1&e=sDDt4A`,
                        },
                    ],
                },
                {
                    id: 'hr-7',
                    label: strings.barHr7,
                    startPhase: 'w1',
                    endPhase: 'closure',
                    description: strings.barHr7Description,
                    documents: [
                        {
                            label: strings.openResourceLabel,
                            url: `${TOOLBOX_URL}/SURGE%20%26%20HR/W1-Transition.%20Safeguarding%20%26%20reporting%20concerns?csf=1&web=1&e=2B80SE`,
                        },
                    ],
                },
            ],
        },
        {
            id: 'surge',
            label: strings.sectorSurge,
            description: strings.sectorSurgeDescription,
            bars: [
                {
                    id: 'surge-1',
                    label: strings.barSurge1,
                    startPhase: 'pre_disaster',
                    endPhase: 'pre_disaster',
                    description: strings.barSurge1Description,
                    documents: [
                        {
                            label: strings.openResourceLabel,
                            url: 'https://ifrcorg.sharepoint.com/:b:/s/IFRCSharing/IQBptZ5JV3tJRYHaOG8XDzIcAdCQlbkbFxVJF-EEtMGAyUY?e=3A00Ac',
                        },
                    ],
                },
                {
                    id: 'surge-2',
                    label: strings.barSurge2,
                    startPhase: 'pre_disaster',
                    endPhase: 'pre_disaster',
                    description: strings.barSurge2Description,
                    documents: [
                        {
                            label: strings.openResourceLabel,
                            url: 'https://ifrcorg.sharepoint.com/:b:/s/IFRCSharing/IQDbKbNALQoNTIazErTjfD9RAXsbs9NCM3B10DVnLrPenJw?e=9esgSv',
                        },
                    ],
                },
                {
                    id: 'surge-3',
                    label: strings.barSurge3,
                    startPhase: 'pre_disaster',
                    endPhase: 'pre_disaster',
                    description: strings.barSurge3Description,
                    documents: [
                        {
                            label: strings.openResourceLabel,
                            url: 'https://ifrcorg.sharepoint.com/:w:/s/IFRCSharing/IQAStj3QceiMTLaTJEUd9c0-AeprVZKJo8_5G_szYSUZqGY?e=rebd3m',
                        },
                    ],
                },
                {
                    id: 'surge-4',
                    label: strings.barSurge4,
                    startPhase: 'w1',
                    endPhase: 'w1',
                    description: strings.barSurge4Description,
                    documents: [
                        {
                            label: strings.openResourceLabel,
                            url: 'https://ifrcorg.sharepoint.com/:w:/s/IFRCSharing/IQAlIgFJyCGbRLwAc6_KdwCIAacVNnh6ESt_SzGbs-ExtoY?e=wYs0Dr',
                        },
                    ],
                },
                {
                    id: 'surge-5',
                    label: strings.barSurge5,
                    startPhase: 'w1',
                    endPhase: 'w1',
                    description: strings.barSurge5Description,
                    documents: [
                        {
                            label: strings.openResourceLabel,
                            url: 'https://ifrcorg.sharepoint.com/:w:/s/IFRCSharing/IQBkX5iqM9HdTKwC0W-YyhpXAV1TTYKT3-fTxcoPMIbfehA?e=QSS7r8',
                        },
                    ],
                },
                {
                    id: 'surge-6',
                    label: strings.barSurge6,
                    startPhase: 'w1',
                    endPhase: 'w1',
                    description: strings.barSurge6Description,
                    documents: [
                        {
                            label: strings.openResourceLabel,
                            url: 'https://ifrcorg.sharepoint.com/:w:/s/IFRCSharing/IQAseWLUmR1sSa7z2T2bisW6AQrZsiV4f_rmPH0GhIr_NhY?e=tWrjDO',
                        },
                    ],
                },
                {
                    id: 'surge-7',
                    label: strings.barSurge7,
                    startPhase: 'w1',
                    endPhase: 'w1',
                    description: strings.barSurge7Description,
                    documents: [
                        {
                            label: strings.openResourceLabel,
                            url: 'https://ifrcorg.sharepoint.com/:w:/s/IFRCSharing/IQARhbk6z5Q6Qp9y-ExqJbXOAQd1DyKcWRCQ2KsZlXeg5ls?e=3uPL5e',
                        },
                    ],
                },
                {
                    id: 'surge-8',
                    label: strings.barSurge8,
                    startPhase: 'w1',
                    endPhase: 'month_4',
                    description: strings.barSurge8Description,
                    documents: [
                        {
                            label: strings.openResourceLabel,
                            url: 'https://ifrcorg.sharepoint.com/:w:/s/IFRCSharing/IQAgwlcDj77NRIWn6gB7H8JOASiRbfXq7y59IRa1iHSPYcY?e=nWDIoa',
                        },
                    ],
                },
                {
                    id: 'surge-9',
                    label: strings.barSurge9,
                    startPhase: 'w2',
                    endPhase: 'month_4',
                    description: strings.barSurge9Description,
                    documents: [
                        {
                            label: strings.openResourceLabel,
                            url: 'https://ifrcorg.sharepoint.com/:w:/s/IFRCSharing/IQDhd_c0Ls73QYDnPnvEY_2pAUktCIMwKY4B4c5l5MPPj8Y?e=41XSxQ',
                        },
                    ],
                },
                {
                    id: 'surge-10',
                    label: strings.barSurge10,
                    startPhase: 'w2',
                    endPhase: 'month_4',
                    description: strings.barSurge10Description,
                    documents: [
                        {
                            label: strings.openResourceLabel,
                            url: 'https://ifrcorg.sharepoint.com/:w:/s/IFRCSharing/IQCtMikcWUOYQrNSddm4ZimeAYChFaYZ0S5uP0l1zF16sPk?e=TFqNgc',
                        },
                    ],
                },
                {
                    id: 'surge-12',
                    label: strings.barSurge12,
                    startPhase: 'month_3',
                    endPhase: 'month_3',
                    description: strings.barSurge12Description,
                    documents: [
                        {
                            label: strings.openResourceLabel,
                            url: 'https://ifrcorg.sharepoint.com/:w:/s/IFRCSharing/IQC5YB5ucigDTI4B54pqYipMAYXRb-aoEYO8SwoTlL4PqWc?e=SO8Wiv',
                        },
                    ],
                },
                {
                    id: 'surge-13',
                    label: strings.barSurge13,
                    startPhase: 'month_4',
                    endPhase: 'month_4',
                    description: strings.barSurge13Description,
                    documents: [
                        {
                            label: strings.openResourceLabel,
                            url: 'https://ifrcorg.sharepoint.com/:x:/s/IFRCSharing/IQAXQDuXTdfjR5BEMX8U474fAWn-UU_zldtkqUNNurfsKYs?e=7uJEZU',
                        },
                    ],
                },
                {
                    id: 'surge-14',
                    label: strings.barSurge14,
                    startPhase: 'month_4',
                    endPhase: 'month_4',
                    description: strings.barSurge14Description,
                    documents: [
                        {
                            label: strings.openResourceLabel,
                            url: 'https://ifrcorg.sharepoint.com/:w:/s/IFRCSharing/IQC1gHqUZQIiS6tYv4PuCPxUAT6MouG6KXCgy-w500Uk9M8?e=qkmoqD',
                        },
                    ],
                },
                {
                    id: 'surge-15',
                    label: strings.barSurge15,
                    startPhase: 'month_4',
                    endPhase: 'month_4',
                    description: strings.barSurge15Description,
                    documents: [
                        {
                            label: strings.openResourceLabel,
                            url: 'https://ifrcorg.sharepoint.com/:w:/s/IFRCSharing/IQD2sk15plAPSqTQHkhfGy5KAXho3WKajy1keOGi2mCkTxY?e=Nscj3E',
                        },
                    ],
                },
            ],
        },
    ];
}

export default useTimelineSectors;
