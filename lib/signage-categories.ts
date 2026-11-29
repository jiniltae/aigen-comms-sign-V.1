import { categories } from '@/lib/data';

export type SignageCategory = {
  slug: string;
  name: string;
  english: string;
  intro: string;
  description: string;
  features: { title: string; body: string }[];
  sections?: { title: string; intro: string; options: { title: string; body: string }[] }[];
};

const definitions: Omit<SignageCategory, 'slug'>[] = [
  { name: '채널간판', english: 'CHANNEL LETTERS', intro: '빛과 입체감으로 완성하는 브랜드의 첫인상', description: '금속과 아크릴을 가공해 입체적인 글자와 로고를 제작합니다. 전면발광, 후광, 비조명 방식 중 공간과 브랜드에 맞는 구성을 선택할 수 있습니다.', features: [{ title: '프레임·바탕 구조', body: '갈바, 스테인리스, 비조명 플렉스, 알루미늄 채널바 등 현장에 맞는 바탕을 선택합니다.' }, { title: '채널 글자 제작 방식', body: '타카채널, 일체형 채널, 후광채널, 쓰리아크릴 등 글자의 구조와 표현을 결정합니다.' }, { title: '조명·마감', body: '전면·후광·복합·비조명과 도장, 헤어라인, 아크릴 및 LED 옵션을 조합합니다.' }], sections: [{ title: '프레임 및 바탕 구조', intro: '채널 글자를 설치할 바탕과 지지 구조를 선택합니다. 실제 구조 사양은 현장 조건에 따라 달라집니다.', options: [{ title: '갈바 프레임', body: '갈바 강판을 절곡·용접하고 도장해 바탕판이나 프레임을 제작합니다.' }, { title: '스테인리스 프레임', body: '스테인리스의 금속 질감과 내식성을 활용하며 헤어라인 등 표면 마감을 선택할 수 있습니다.' }, { title: '비조명 플렉스 바탕', body: '비조명 플렉스 원단을 적용한 바탕에 채널 글자를 조합합니다.' }, { title: '알루미늄 채널바', body: '알루미늄 채널바를 바탕 구조로 활용해 글자 설치 및 마감 구성을 계획합니다.' }] }, { title: '채널 글자 종류', intro: '글자의 제작 구조를 선택합니다. 프레임 선택과는 별개이며, 조명 방식과도 구분됩니다.', options: [{ title: '타카채널', body: '측면과 전면 소재를 조립하는 방식의 채널 글자입니다. 글자 형상과 마감에 따라 세부 사양을 정합니다.' }, { title: '일체형 채널', body: '글자 외형과 전면부를 일체감 있게 표현하는 제작 방식입니다.' }, { title: '후광채널', body: '글자 뒤쪽으로 빛을 비춰 벽면에 간접광을 만드는 방식입니다.' }, { title: '쓰리아크릴 채널', body: '아크릴 단차와 층 구성을 활용해 입체적인 글자 표현을 구현합니다.' }] }, { title: '조명과 마감 옵션', intro: '같은 프레임과 글자 방식이라도 조명과 마감 선택에 따라 완성된 인상이 달라집니다.', options: [{ title: '조명 방식', body: '전면발광, 후광발광, 전·후면 복합발광, 비조명 중 설계에 맞는 방식을 선택합니다.' }, { title: '표면 마감', body: '도장 색상, 스테인리스 헤어라인, 아크릴 색상과 두께 등을 검토합니다.' }, { title: 'LED 사양', body: '색온도, 광량, 채널 깊이와 전원 설계를 설치 환경에 맞춰 조정합니다.' }] }] },
  { name: '스카시간판', english: 'DIMENSIONAL LETTERS', intro: '소재의 질감으로 표현하는 입체 사인', description: '아크릴, 고무, 금속 등의 소재를 글자와 로고 형태로 가공하는 방식입니다. 설치 환경과 디자인에 따라 두께, 도장, 표면 마감을 조합합니다.', features: [{ title: '아크릴', body: '선명한 색상과 깔끔한 절단면을 표현합니다.' }, { title: '고무', body: '입체감과 다양한 도장 마감을 적용할 수 있습니다.' }, { title: '금속', body: '스테인리스와 금속 마감으로 고급스러운 질감을 구현합니다.' }] },
  { name: '플렉스간판', english: 'FLEX SIGNAGE', intro: '넓은 면적에 브랜드를 선명하게 전달하는 사인', description: '프레임에 플렉스 원단을 고정해 제작하는 간판입니다. 조명형과 비조명형으로 구성할 수 있으며 매장 전면과 넓은 파사드에 적합합니다.', features: [{ title: '조명형', body: '내부 광원을 이용해 야간에도 화면을 고르게 보여줍니다.' }, { title: '비조명형', body: '외부 조명이나 자연광을 활용하는 경제적인 구성입니다.' }, { title: '프레임', body: '설치 면적과 현장 조건에 맞춰 구조를 설계합니다.' }] },
  { name: '갈바간판', english: 'METAL SIGNAGE', intro: '금속의 견고함과 디테일을 살린 파사드', description: '갈바 강판을 절곡·용접·도장해 간판 바탕과 구조물을 제작합니다. 채널 글자, 타공, 조명 등과 결합해 다양한 디자인을 구현할 수 있습니다.', features: [{ title: '절곡·용접', body: '현장 치수에 맞춰 입체적인 금속 구조를 제작합니다.' }, { title: '도장 마감', body: '브랜드 색상과 외부 환경을 고려해 마감합니다.' }, { title: '조명 결합', body: '타공·확산판·LED 등을 조합할 수 있습니다.' }] },
  { name: '돌출간판', english: 'PROJECTING SIGNS', intro: '보행자의 시선에서 발견되는 브랜드', description: '건물 벽면에서 돌출되도록 설치하는 간판입니다. 양면 노출이 가능해 보행 동선에서 매장 위치를 알리는 데 효과적입니다.', features: [{ title: '양면 디자인', body: '양방향 보행자에게 브랜드를 노출합니다.' }, { title: '조명 옵션', body: '내부 조명 또는 비조명 방식으로 제작합니다.' }, { title: '설치 구조', body: '벽체 상태와 돌출 길이, 관련 기준을 고려합니다.' }] },
  { name: '어닝', english: 'AWNINGS', intro: '공간의 분위기와 실용성을 함께 만드는 차양', description: '매장 외부에 설치하는 차양 구조물로, 색상과 로고 인쇄를 통해 브랜드 이미지를 표현합니다. 설치 위치와 사용 목적에 맞춰 형태를 선택합니다.', features: [{ title: '원단·색상', body: '공간의 톤과 어울리는 원단 및 색상을 선택합니다.' }, { title: '브랜드 표현', body: '로고와 문구를 적용해 외관의 통일감을 높입니다.' }, { title: '현장 맞춤', body: '출입구와 보행 동선, 고정 구조를 고려합니다.' }] },
  { name: '실내사인', english: 'INTERIOR SIGNAGE', intro: '공간 안에서 브랜드 경험을 완성하는 디테일', description: '로비, 안내 데스크, 벽면 등에 설치하는 로고 사인과 안내 사인입니다. 공간의 조도와 마감재에 맞춰 소재와 조명 방식을 정합니다.', features: [{ title: '로고 사인', body: '벽면과 카운터에 브랜드의 정체성을 표현합니다.' }, { title: '안내 사인', body: '동선과 정보 전달을 고려해 디자인합니다.' }, { title: '간접 조명', body: '공간 분위기에 맞춘 부드러운 빛을 연출합니다.' }] },
];

export const signageCategories: SignageCategory[] = definitions
  .filter((item) => categories.includes(item.name))
  .map((item) => ({ ...item, slug: encodeURIComponent(item.name) }));

export function getSignageCategory(slug: string) {
  return signageCategories.find((item) => item.name === slug);
}
