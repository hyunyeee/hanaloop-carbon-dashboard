# Carbon Emissions Dashboard

### 프로젝트 링크

https://hyunyeee-carbon-dashboard.vercel.app

### 주요 화면 구성
<b>Dashboard</b>
<img width="5025" height="3990" alt="main" src="https://github.com/user-attachments/assets/65a84722-574b-4b6b-9cee-6149d70ba42c" />

<b>Data Import / Reports</b>
<img width="5040" height="6306" alt="feature" src="https://github.com/user-attachments/assets/35cebae4-1032-4326-8576-ae85f4df202d" />

### 1. 프로젝트 소개

Carbon Emissions Dashboard는 기업의 활동 데이터와 배출계수를 기반으로 탄소 배출량을 계산하고, 핵심 지표와 시각화를 통해 배출 현황을 빠르게 파악할 수 있는 대시보드입니다.

PCF(Product Carbon Footprint)는 제품 또는 활동 단위에서 발생하는 온실가스 배출량을 CO₂e 기준으로 환산한 값입니다. 이 프로젝트에서는 활동량(Activity)과 배출계수(Emission Factor)를 매칭해 kgCO₂e 단위의 배출량을 계산하고, 대시보드에서는 tCO₂e 중심으로 표시합니다.

주요 타겟 사용자는 CSV 기반 원본 데이터를 다루는 실무자와, 월별/유형별 배출 흐름 및 요약 리포트를 빠르게 확인해야 하는 경영자입니다.

### 2. 기술 스택

- **Next.js App Router**: 한 페이지 앱 구조 안에서도 향후 페이지/서버 기능 확장이 쉬운 기반을 제공하기 위해 선택했습니다.
- **React + TypeScript**: 컴포넌트 기반 UI와 데이터 타입 안정성을 함께 확보하기 위해 사용했습니다.
- **Tailwind CSS + shadcn/ui**: 빠르게 일관된 SaaS 대시보드 UI를 구성하고, 카드/버튼 같은 기본 UI 패턴을 재사용하기 위해 사용했습니다.
- **Zustand**: 현재 메뉴, 필터, 데이터 refresh trigger처럼 작은 전역 상태를 가볍게 관리하기 위해 선택했습니다.
- **Supabase(PostgreSQL)**: 과제 범위에서 백엔드 서버 없이도 활동 데이터와 배출계수를 저장/조회할 수 있어 client-side 방식으로 연결했습니다.
- **PapaParse**: CSV header 기반 파싱과 브라우저 내 검증 흐름을 간단하게 구현하기 위해 사용했습니다.
- **Recharts**: 월별 BarChart, 유형별 PieChart를 빠르게 구현하고 반응형 차트를 구성하기 위해 사용했습니다.

### 3. 주요 기능

- **Sidebar 기반 화면 전환**  
  실제 라우팅 없이 Zustand 상태로 Dashboard, Data Import, Emission Factors, Reports 화면을 전환합니다.

- **CSV 업로드 및 데이터 교체**  
  사용자는 제공된 CSV를 업로드하고, 앱은 한국어 컬럼명을 Activity 타입으로 매핑합니다. 업로드 시 기존 `activities` 데이터를 삭제한 뒤 새 데이터만 저장해 중복 업로드 문제를 방지합니다.

- **Supabase 기반 계산**  
  Dashboard는 Supabase의 `activities`, `emission_factors` 데이터를 우선 조회합니다. 조회 실패 또는 데이터 부재 시 seed 데이터를 fallback으로 사용해 화면이 비어 보이지 않도록 설계했습니다.

- **KPI 및 차트 시각화**  
  총 배출량, 주요 배출원, 레코드 수를 KPI 카드로 표시하고, 월별 배출량과 유형별 배출 비중을 차트로 제공합니다.

- **필터링**  
  활동 유형과 월 필터를 적용하면 KPI, 차트, 테이블이 동일한 필터 기준으로 즉시 업데이트됩니다.

- **텍스트 기반 Reports**  
  Dashboard와 중복되는 차트/KPI를 반복하지 않고, Executive Summary, Key Findings, Risk & Opportunity, Data Quality Notes 형태의 경영진용 요약 리포트를 제공합니다.

### 4. 시스템 구조

데이터 흐름은 다음 순서로 구성했습니다.

CSV → PapaParse parsing → Supabase activities 저장 → Supabase 조회 → PCF 계산 → KPI/Chart/Table UI

- **상태 관리**  
  `src/store/useDashboardStore.ts`에서 현재 메뉴, 활동 유형 필터, 월 필터, `refreshKey`를 관리합니다. CSV 업로드 후 `refreshKey`를 증가시켜 Dashboard가 Supabase 데이터를 다시 조회하도록 했습니다.

- **컴포넌트 구조**  
  `Sidebar`는 화면 전환만 담당하고, 각 View는 자신의 도메인 UI만 담당합니다.  
  `DashboardView`는 계산 결과 표시, `DataImportView`는 CSV 업로드, `EmissionFactorsView`는 배출계수 조회/표시, `ReportsView`는 계산 결과를 문장형 리포트로 변환하는 역할을 맡습니다.

- **데이터 / UI / 상태 분리**  
  타입은 `src/types/emissions.ts`, seed 데이터는 `src/data/seed.ts`, 계산 로직은 `src/lib/emissions.ts`, Supabase 연동은 `src/lib/supabase-emissions.ts`에 분리했습니다. UI 컴포넌트가 계산식이나 DB row mapping을 직접 알지 않도록 구성했습니다.

### 5. 데이터 모델 및 계산

- **Activity**  
  날짜, 활동 유형, 설명, 활동량, 단위를 담는 원본 활동 데이터입니다.

- **EmissionFactor**  
  활동 유형과 설명에 대응하는 배출계수 데이터입니다. Supabase의 `factor_unit` 컬럼은 앱 내부에서 `factorUnit`으로 매핑합니다.

- **계산 방식**  
  Activity의 `type + description`이 EmissionFactor의 `type + description`과 일치하면 다음 식으로 배출량을 계산합니다.

`emissionKgCO2e = amount * factor`

화면에서는 읽기 쉬운 단위로 변환합니다.

`1 tCO₂e = 1000 kgCO₂e`

### 5-1. 스키마 다이어그램

Supabase에서는 활동 데이터와 배출계수를 별도 테이블로 관리합니다. 현재는 단순한 과제 범위를 유지하기 위해 물리적 foreign key를 두지 않고, 앱 계산 로직에서 `type + description` 조합으로 배출계수를 매칭합니다.

```mermaid
erDiagram
  activities {
    uuid id PK
    date date
    text type
    text description
    numeric amount
    text unit
    timestamp created_at
  }

  emission_factors {
    uuid id PK
    text type
    text description
    numeric factor
    text factor_unit
    text version
    timestamp created_at
  }

  activities }o..o{ emission_factors : "matched by type + description"
```

### 6. UX 설계

- **Skeleton loading**  
  Supabase 조회가 매우 빠르게 끝날 때 텍스트 로딩이 깜빡이는 문제가 있어 최소 600ms 로딩 시간을 두고, KPI/차트/테이블 영역별 skeleton을 표시했습니다.

- **SessionStorage cache**  
  사이드바 화면 이동 시 매번 skeleton이 짧게 깜빡이지 않도록 Dashboard와 Emission Factors 데이터를 sessionStorage에 캐싱했습니다. 첫 hydration mismatch를 피하기 위해 초기 서버 렌더와 클라이언트 첫 렌더는 동일하게 유지하고, hydration 이후 캐시를 사용하도록 처리했습니다.

- **Seed fallback**  
  Supabase 환경변수 누락, RLS 설정 문제, 빈 데이터 상태에서도 평가자가 UI와 계산 흐름을 확인할 수 있도록 seed 데이터를 fallback으로 사용했습니다.

- **CSV replace 방식**  
  같은 CSV를 여러 번 업로드했을 때 중복 row가 쌓이지 않도록 append 대신 replace를 선택했습니다. 과제 데이터는 단일 원본 CSV 기준으로 계산되어야 하므로, 업로드 결과와 seed 결과가 동일하게 유지되는 것이 더 중요하다고 판단했습니다.

- **필터 UX**  
  필터 변경은 서버 재조회 없이 이미 로드된 계산 데이터에서 즉시 반영합니다. 사용자가 필터를 바꿀 때마다 loading을 보여주지 않아 대시보드 탐색 흐름이 끊기지 않습니다.

- **Reports UX**  
  경영자 화면은 차트보다 해석 가능한 문장을 우선했습니다. 최대 배출원, 최고 배출 월, 데이터 품질 상태를 텍스트로 제공해 의사결정자가 빠르게 읽을 수 있도록 구성했습니다.

### 7. 설계 결정 & Trade-off

- **CSV vs Excel 직접 처리**  
  현재 범위에서는 CSV만 지원했습니다. Excel(xlsx)은 실제 업무에서 유용하지만 파싱 규칙, 시트 선택, 병합 셀 등 예외가 많아 초기 과제 범위에서는 CSV 파싱 안정성을 우선했습니다.

- **Replace vs Append**  
  append는 데이터 이력을 남기기 좋지만, 같은 파일 재업로드 시 중복 계산 위험이 큽니다. 이 과제는 최신 원본 CSV를 기준으로 대시보드를 재현하는 흐름이므로 replace 방식을 선택했습니다.

- **Client-side Supabase vs API 서버**  
  API Route나 서버 액션을 만들면 보안과 검증 계층을 더 잘 분리할 수 있습니다. 다만 이번 과제에서는 인증 없이 최소 연결을 목표로 했기 때문에 client-side Supabase를 사용했습니다.

- **Skeleton 유지 vs 즉시 seed 표시**  
  Vercel 썸네일과 초기 화면 안정성을 위해 seed fallback은 유지하되, 실제 데이터 조회 중에는 skeleton을 보여주는 방식을 선택했습니다. 대신 sessionStorage 캐싱으로 탭 이동 시 반복 로딩 체감을 줄였습니다.

- **Simple schema vs 확장성**  
  `activities`와 `emission_factors`를 단순한 테이블로 유지했습니다. 버전 관리, 업로드 이력, 조직별 권한 같은 확장은 아직 넣지 않아 구현 범위를 명확히 했습니다.

### 8. AI 활용 내역

AI는 구현 보조와 검증 관점 정리에 사용했습니다.

- 컴포넌트 구조 초안 설계
- Zustand 상태 구조 정리
- Supabase row mapping 및 CSV validation 흐름 작성
- Skeleton loading, sessionStorage cache, hydration mismatch 원인 점검
- 텍스트 기반 Reports 화면의 정보 구조 설계
- README 구조화와 trade-off 설명 정리

검증은 AI 답변에 의존하지 않고 로컬 명령으로 확인했습니다.

- `npx tsc --noEmit`
- `npm run lint`
- `npm run build`
- 로컬 브라우저에서 주요 화면과 업로드 흐름 확인

### 9. 실행 방법

1. 저장소를 clone합니다.
2. 의존성을 설치합니다: `npm install`
3. `.env.local`에 Supabase 환경 변수를 설정합니다.
4. 개발 서버를 실행합니다: `npm run dev`
5. 브라우저에서 `http://localhost:3000`을 엽니다.

### 10. 환경 변수

`.env.local`에 다음 값을 설정합니다.

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`

Supabase RLS가 켜져 있다면 `activities`, `emission_factors`에 대해 anon select/insert/delete 정책이 필요합니다.

### 11. 개선 방향

- Excel(xlsx) 직접 업로드 지원
- 업로드 dataset versioning 및 이전 업로드 이력 조회
- 인증 및 역할 기반 권한 관리
- 배출계수 버전별 계산 결과 비교
- CSV validation 상세 리포트 제공
- 리포트 다운로드 기능

### 12. 개발 기간

과제는 2일(48시간) 내 수행 조건이었으며, 토요일과 월요일에 나누어 진행했습니다.

- 1일차 (토): 프로젝트 초기 세팅, 대시보드 구조 설계, seed 데이터 기반 계산 로직 및 차트/필터 구현
- 2일차 (월): Supabase 연동, CSV 업로드 및 replace 처리, skeleton loading UX 개선, 캐싱 적용, reports view 및 README 작성

커밋 히스토리 기준으로 주요 기능은 짧은 시간 안에 집중적으로 구현되었으며,
전체적으로 약 6~8시간 정도의 순수 개발 시간이 소요되었습니다.
