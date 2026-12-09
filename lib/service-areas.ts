export const serviceAreas = [
  { slug: 'mapo', district: '마포구', neighborhoods: ['홍대', '합정', '연남동', '망원동', '상수동', '공덕', '마포역'], description: '홍대·합정·연남동 등 마포구 상권의 매장 간판 제작 및 시공 상담' },
  { slug: 'yeongdeungpo', district: '영등포구', neighborhoods: ['여의도', '문래동', '영등포', '당산동', '신길동', '선유도'], description: '여의도·문래동·당산동 등 영등포구 상권의 간판 제작 및 시공 상담' },
  { slug: 'seodaemun', district: '서대문구', neighborhoods: ['신촌', '이대', '홍제동', '연희동', '남가좌동'], description: '신촌·이대·연희동 등 서대문구 상권의 간판 제작 및 시공 상담' },
  { slug: 'jongno', district: '종로구', neighborhoods: ['종로', '광화문', '대학로', '혜화동', '익선동', '서촌', '안국역'], description: '종로·광화문·대학로 등 종로구 상권의 간판 제작 및 시공 상담' },
  { slug: 'eunpyeong', district: '은평구', neighborhoods: ['연신내', '불광동', '응암동', '녹번동', '구산동', '역촌동', '은평뉴타운'], description: '연신내·불광동·응암동 등 은평구 상권의 간판 제작 및 시공 상담' },
] as const;
export type ServiceArea = (typeof serviceAreas)[number];
export const findServiceArea = (slug: string) => serviceAreas.find(area => area.slug === slug);
