// 프로젝트 상세 페이지(project.html?p=slug) 내용
// - slug 는 index.html 의 data-slug 와 같아야 합니다.
// - kind: 'app' 이면 폰 목업, 'web' 이면 맥북 목업에 cover 화면이 들어갑니다.
// - stack 의 icon 은 assets/icons/ 의 파일 이름(확장자 빼고). 없으면 글자만 나옵니다.
// - 비워 둔 항목(빈 배열, 빈 문자열)은 페이지에서 그 칸이 통째로 빠집니다.
// - hawe 는 학술대회 논문 내용으로 채웠고, 나머지 셋은 예시 내용입니다. TODO: 실제 내용으로 바꿔 주세요.
window.PROJECTS = [
  {
    slug: 'hawe',
    kind: 'app',
    name: 'HA‘WE',
    title: 'AI 관계 유지 앱',
    summary: '관계에 맞춘 AI 미션으로 소규모 그룹의 일상 공유와 관계 유지를 돕는 모바일 앱.',
    period: '2026',
    role: 'TODO: 맡은 역할',
    team: '5명',
    stack: [
      { name: 'SwiftUI' },
      { name: 'Kotlin · Compose' },
      { name: 'Spring Boot', icon: 'spring' },
      { name: 'MySQL (RDS)', icon: 'mysql' },
      { name: 'Docker', icon: 'docker' },
      { name: 'AWS', icon: 'aws' },
      { name: 'Amazon Bedrock' },
    ],
    cover: 'assets/projects/app-1-01.svg',
    links: [
      { label: '논문 PDF', href: 'assets/papers/hawe-kaicts-2026.pdf' },
      { label: 'GitHub', href: 'https://github.com/' },
    ],
    overview: [
      '청년의 사회적 고립이 커지는 가운데, 연락할 구실이 없거나 형식이 부담스러우면 메신저가 있어도 접촉은 잘 늘지 않습니다.',
      'HA‘WE 는 그룹의 관계(연인, 가족, 친구)에 맞춘 AI 미션을 매일 발행해, 사진·글·그림으로 가볍게 일상을 나누는 계기를 만듭니다.',
    ],
    features: [
      { title: '관계 맞춤 AI 미션', desc: '서버가 미션 틀을 정하고 LLM(Claude)은 빈칸만 채웁니다. 관계별 말투와 금지 주제를 지키고, 최근 미션과 겹치면 다시 만듭니다.' },
      { title: '반응을 배우는 미션 선택', desc: '톰슨 샘플링 기반 멀티 암드 밴딧으로 참여율과 제출 충실도가 높은 틀을 점점 자주 냅니다.' },
      { title: '사진·그림 AI 피드백', desc: 'CLIP 으로 사진과 주제의 적합도를 계산하고, 기기 안의 소형 CNN 이 그림을 실시간으로 추측합니다.' },
      { title: '얼굴 모자이크', desc: '사진 속 얼굴을 기기 안에서 찾아 가리고, 서버에는 모자이크된 이미지만 올립니다.' },
    ],
    my: [
      'TODO: 내가 맡은 일을 적어 주세요 (예: Spring Boot API 서버와 미션 스케줄러 구현)',
      'TODO: 예) Docker 이미지로 EC2 배포, Lambda 비전 서비스 분리',
    ],
    challenges: [
      { title: '호출이 적은 비전 서비스의 비용', problem: '사진 제출·미션 발행·검색 때만 쓰이는 비전 모델을 상시 서버에 두면 자원이 낭비됩니다.', solution: '비전 서비스를 AWS Lambda 로 분리해 호출된 만큼만 과금되게 하고, API 서버와 구조적으로 떼어 유지보수성을 높였습니다.' },
      { title: 'LLM 응답의 형식과 품질', problem: '자유롭게 생성하면 길이·금지어·형식이 흔들리고 최근 미션과 비슷해집니다.', solution: '도구 호출로 JSON 형식을 강제하고, 서버가 길이·금지어·유사도를 다시 검증해 실패하면 재시도하거나 예비 문장을 발행합니다.' },
    ],
    results: [
      '자체 사진 평가 ROC-AUC 0.958',
      '그림 인식 CNN 158KB, top-3 93.1%',
      'KAICTS 학술대회 논문 발표 (2026)',
    ],
    gallery: ['assets/projects/app-1-01.svg', 'assets/projects/app-2-01.svg', 'assets/projects/app-1-01.svg'],
  },
  {
    slug: 'travel-sns',
    kind: 'app',
    name: '',
    title: '여행 SNS 앱',
    summary: '여행 경험을 기록하고 공유하는 SNS 앱.',
    period: '2025',
    role: '예시) 프론트엔드 · 앱 개발',
    team: '예시) 4명',
    stack: [
      { name: 'React', icon: 'react' },
      { name: 'TypeScript', icon: 'typescript' },
      { name: 'Node.js', icon: 'nodejs' },
      { name: 'MySQL', icon: 'mysql' },
    ],
    cover: 'assets/projects/app-2-01.svg',
    links: [{ label: 'GitHub', href: 'https://github.com/' }],
    overview: [
      '예시) 여행 사진과 기록이 여러 앱에 흩어져 있어 한 번의 여행을 돌아보기 어려웠습니다.',
      '예시) 장소별로 사진과 글을 묶어 지도 위에 기록하고, 친구와 여행을 공유할 수 있게 만들었습니다.',
    ],
    features: [
      { title: '예시) 지도 위 여행 기록', desc: '사진의 위치 정보로 방문한 장소를 지도에 자동으로 표시합니다.' },
      { title: '예시) 여행 피드', desc: '친구의 여행을 시간순으로 보고 댓글과 좋아요를 남깁니다.' },
      { title: '예시) 여행 앨범', desc: '한 번의 여행을 하나의 앨범으로 묶어 공유 링크를 만듭니다.' },
    ],
    my: ['예시) 피드 화면과 무한 스크롤 구현', '예시) 이미지 업로드와 썸네일 처리'],
    challenges: [
      { title: '예시) 사진이 많은 피드의 속도', problem: '원본 사진을 그대로 불러와 피드가 느렸습니다.', solution: '업로드 때 썸네일을 만들고 화면에 보일 때만 불러오도록 바꿨습니다.' },
    ],
    results: ['예시) 교내 프로젝트 발표', '예시) 베타 사용자 30명'],
    gallery: ['assets/projects/app-2-01.svg', 'assets/projects/app-2-01.svg', 'assets/projects/app-2-01.svg'],
  },
  {
    slug: 'trip-archive',
    kind: 'web',
    name: '',
    title: '여행 계획·아카이브 웹',
    summary: '여행 계획을 세우고 다녀온 여행을 한곳에 모아 두는 웹.',
    period: '2026',
    role: '예시) 풀스택 개발',
    team: '예시) 3명',
    stack: [
      { name: 'Next.js', icon: 'nextjs' },
      { name: 'TypeScript', icon: 'typescript' },
      { name: 'Tailwind CSS', icon: 'tailwindcss' },
      { name: 'PostgreSQL', icon: 'postgres' },
    ],
    cover: 'assets/projects/web-1-01.svg',
    links: [
      { label: '사이트 보기', href: 'https://example.com/' },
      { label: 'GitHub', href: 'https://github.com/' },
    ],
    overview: [
      '예시) 여행 계획은 메모 앱에, 예약은 메일에, 사진은 갤러리에 흩어져 있었습니다.',
      '예시) 일정·장소·예약·기록을 하나의 여행 페이지에 모으는 웹을 만들었습니다.',
    ],
    features: [
      { title: '예시) 일정 보드', desc: '날짜별로 장소를 끌어다 놓아 일정을 짭니다.' },
      { title: '예시) 함께 계획하기', desc: '링크로 초대한 친구와 같은 일정을 동시에 고칩니다.' },
      { title: '예시) 여행 아카이브', desc: '다녀온 여행의 사진과 메모를 일정 위에 그대로 남깁니다.' },
    ],
    my: ['예시) 일정 보드 드래그 앤 드롭 구현', '예시) 데이터 모델과 API 설계'],
    challenges: [
      { title: '예시) 동시에 고칠 때 충돌', problem: '두 사람이 같은 날 일정을 고치면 한쪽 변경이 사라졌습니다.', solution: '변경을 항목 단위로 나눠 저장하고, 마지막 변경 시각으로 병합했습니다.' },
    ],
    results: ['예시) 팀 여행 3회에 실제로 사용'],
    gallery: ['assets/projects/web-1-01.svg', 'assets/projects/web-1-01.svg'],
  },
  {
    slug: 'web-2',
    kind: 'web',
    name: '',
    title: '웹 프로젝트 2',
    summary: '예시) 한 줄 소개를 적어 주세요.',
    period: '2025',
    role: '예시) 프론트엔드',
    team: '예시) 개인',
    stack: [
      { name: 'React', icon: 'react' },
      { name: 'FastAPI', icon: 'fastapi' },
      { name: 'Python', icon: 'python' },
    ],
    cover: 'assets/projects/web-2-01.svg',
    links: [{ label: 'GitHub', href: 'https://github.com/' }],
    overview: ['예시) 어떤 문제를 풀려고 만들었는지 적어 주세요.'],
    features: [
      { title: '예시) 주요 기능 1', desc: '기능 설명을 한두 문장으로 적어 주세요.' },
      { title: '예시) 주요 기능 2', desc: '기능 설명을 한두 문장으로 적어 주세요.' },
    ],
    my: ['예시) 맡은 일'],
    challenges: [],
    results: [],
    gallery: ['assets/projects/web-2-01.svg'],
  },
];
