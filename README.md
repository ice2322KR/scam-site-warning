# 사기 의심 사이트 경고 (크롬/엣지 확장프로그램) v1.0.0

결제·투자·부업 등으로 유인하는 사기 의심 사이트(무료 리딩방, 고수익 재택알바, 원금보장 투자, 가짜 쇼핑몰, 피싱 등)를 **Gemini AI(무료 등급)** 로 판단해, 위험도가 기준값(기본 10%) 이상이면 화면 위에 **[경고]** 배너(유형·위험도·이유)를 표시합니다.

## 설치
1. 이 저장소의 [Releases](https://github.com/ice2322KR/scam-site-warning/releases)에서 `scam-site-warning_v1.0.0.zip`을 받습니다.
2. zip 파일을 압축 해제합니다.
3. 크롬(또는 엣지) 주소창에 `chrome://extensions` (엣지는 `edge://extensions`) 입력
4. 오른쪽 위 **개발자 모드** 켜기
5. **압축해제된 확장 프로그램을 로드합니다** 클릭 → 압축 푼 폴더 선택
6. 설치 직후 열리는 설정 페이지에서 아래 API 키를 등록합니다.

## Gemini API 키 발급 (무료, 직접)
1. https://aistudio.google.com/apikey (Google AI Studio) 접속
2. 구글 계정 로그인, 이용약관 동의
3. **Create API key**(API 키 만들기) 클릭 (프로젝트 선택 창이 나오면 기본 프로젝트 선택)
4. 키 **복사**
5. 확장 설정 페이지 입력칸에 붙여넣기 → **저장** → **연결 테스트** ("연결 성공" 확인)

※ AI Studio 화면 문구는 바뀔 수 있습니다. 비슷한 이름의 버튼을 찾으세요.
※ 무료 등급은 호출 한도가 있고, **무료 등급에서는 보낸 내용이 구글 서비스 개선에 사용될 수 있습니다.**
※ 학교(워크스페이스) 계정은 관리자 정책으로 막힐 수 있어 **개인 구글 계정을 권장**합니다.
※ 키는 이 브라우저의 `chrome.storage.local`에만 저장되며 코드에 들어 있지 않습니다. 비밀번호처럼 보관하세요.

## 동작 방식
- 먼저 **로컬**에서 가볍게 판단: 결제 키워드·카드 입력칸, 사기 유형 키워드(리딩방, 원금보장, 재택알바, 오픈채팅·텔레그램 유도, 선입금·수수료·보증금 등) 가 있을 때만 AI를 호출합니다. (무료 한도 절약)
- 같은 주소는 기본 30분 캐시합니다.
- AI에는 URL(쿼리 제외)·도메인·제목·본문 일부(6,000자 이내)만 보내며, 입력칸 값은 보내지 않고 카드번호·전화번호·이메일·주민번호·계좌번호 패턴은 마스킹합니다.
- AI 응답: `{risk_percent, scam_type, reasons[], summary}`. 판단 실패 시 화면에는 아무것도 표시하지 않고, 툴바 아이콘 배지(!)와 팝업에서 오류를 확인할 수 있습니다.
- 배너에는 경찰청 [사기 의심 전화·계좌 조회](https://cyberbureau.police.go.kr/prevention/sub7.jsp?mid=020600), [사이버범죄 신고(ECRM)](https://ecrm.police.go.kr/) 링크가 있습니다.

## 허용 목록 (검사 건너뛰기)
검증된 대형 쇼핑몰·결제사 등은 검사하지 않습니다. 기본: naver.com, coupang.com, gmarket.co.kr, auction.co.kr, 11st.co.kr, ssg.com, lotteon.com, kurly.com, musinsa.com, oliveyoung.co.kr, interpark.com, tmon.co.kr, wemakeprice.com, aliexpress.com, amazon.com, kakao.com, toss.im, kakaopay.com, payco.com, inicis.com, tosspayments.com, nicepay.co.kr, kcp.co.kr, danawa.com, yes24.com, kyobobook.co.kr, aladin.co.kr, google.com, apple.com, microsoft.com
- 호스트가 해당 도메인과 **정확히 같거나 그 하위 도메인**(`m.naver.com`)일 때만 허용합니다. `naver.com.evil.xyz` 같은 위장 주소는 허용되지 않아 검사됩니다.
- 설정 페이지에서 추가/삭제/기본값 복원이 가능합니다. 팝업의 "지금 검사"는 허용 목록 사이트에서도 실행됩니다.
- 주의: 허용 목록 사이트 안에서 올라오는 개인 게시글·판매자 사기(예: 중고거래)는 검사하지 않습니다.

## 팝업·설정
- 팝업: 현재 페이지 위험도/유형/이유, **지금 검사** 버튼, 사용 on/off
- 설정: API 키, 연결 테스트, 기준값(%), 모델명(기본 `gemini-3.5-flash-lite`), 캐시 시간, 허용 목록

## 한계
AI 판단은 **오탐·미탐이 있을 수 있는 참고 정보**입니다. 기준값 10%는 민감해서 정상 사이트에도 경고가 뜰 수 있습니다(설정에서 조정). 경고가 없어도 안전을 보장하지 않습니다.
