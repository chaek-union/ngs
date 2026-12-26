# 오믹스 기술의 원리와 응용

저자: [안준용 (Joon-Yong An), 고려대학교 보건과학대학 바이오시스템의과학부](https://joonanlab.github.io/team/)

*마지막 수정: 2026년 12월 26일*

![오믹스 기술의 원리와 응용 표지](assets/ngs-cover.png)

---

## 이 책에 대하여

이 책은 시퀀싱과 오믹스 기술이 분자 하나를 측정 신호로 바꾸는 원리와 그 원시 데이터를 생물학적 결론으로 해석하는 계산 절차를 함께 다룬다. 시퀀싱 장비에서 나오는 염기서열과 분석 파일의 수치는 효소 반응, 라이브러리 제작, 바코드 부착, 광학 및 전기 신호 판독을 거쳐 남긴 관측값이다. 연구 현장에서는 정렬 파일, 변이 목록, 발현 행렬, 피크 파일을 확정된 사실처럼 다루다가 라이브러리 편향, 바코드 충돌, 검출 누락, 해상도 한계가 어느 실험 단계에서 생겼는지 놓치기 쉽다. 각 기술에서 장비가 직접 측정한 값과 분석 프로그램이 추정한 결과를 나누어 보아야 데이터가 어디까지 말해 주는지 판단할 수 있다.

앞쪽에서는 일루미나, 팩바이오, 울티마, 옥스퍼드 나노포어, 로슈 같은 숏리드와 롱리드 플랫폼의 염기 판독 원리를 정리하고 참조 유전체 정렬, 유전체 조립, 변이 검출, haplotype phasing으로 이어지는 전장 유전체 분석을 살펴본다. 이어 벌크와 롱리드 전사체 시퀀싱, RNA 메틸화 변형 정량, 단일세포와 spatial transcriptomics 기술의 바코드 설계와 분자 정량 원리를 다룬다. 뒤쪽에서는 열린 염색질과 단백질 결합 DNA, 단일세포 멀티오믹스, 유전체의 삼차원 공간 접촉을 거쳐 DNA 바코드 기반 단백질체 분석과 리포터 및 단일세포 교란 실험으로 유전자 발현 조절을 검증하는 방법까지 정리한다. 기술마다 실험 설계의 선택이 최종 수치와 해석의 한계를 어떻게 바꾸는지 계산 예제로 확인한다. 이해를 돕기 위해 가정한 수치와 원논문의 실측 수치는 문장과 표에서 구분해 적었다. 각 주제 끝에는 실제 연구 논문의 그림과 표를 원문 자료와 대조하며 읽는 연습을 담았다.

DNA와 RNA의 기본 구조를 배운 학부 고학년과 대학원 초급 연구자, 오믹스 논문과 분석 결과를 처음 접하는 의생명 분야 독자를 대상으로 썼다. 분자생물학의 기초 개념을 알고 있으면 처음부터 읽을 수 있고 사전 프로그래밍 경험은 요구하지 않는다. 장별 본문과 그림, 기술별 개념 애니메이션, 연구 사례를 한 화면에서 이어 보는 보조 열람 페이지([그림과 애니메이션으로 읽기](visuals.html))도 함께 활용할 수 있다.

---

## 목차

### Part 1. 시퀀싱 기술

* [1장. 일루미나(Illumina)의 합성 기반 시퀀싱](part1/chapter1.md)
* [2장. 팩바이오(PacBio)의 HiFi 시퀀싱](part1/chapter2.md)
* [3장. 울티마 지노믹스(Ultima Genomics)의 플로 시퀀싱](part1/chapter3.md)
* [4장. 옥스퍼드 나노포어(Oxford Nanopore)의 전류 측정](part1/chapter4.md)
* [5장. 로슈(Roche)의 확장 시퀀싱(SBX)](part1/chapter5.md)

### Part 2. 전장 유전체 시퀀싱(WGS) 분석

* [6장. 참조 유전체 정렬(Alignment)](part2/chapter6.md)
* [7장. 유전체 조립(Assembly)](part2/chapter7.md)
* [8장. 작은 변이 검출(Small variant calling)](part2/chapter8.md)
* [9장. 여러 샘플에서 변이 검출하기(Joint calling)](part2/chapter9.md)
* [10장. 같은 염색체에 있는 유전변이 찾기(Haplotype phasing)](part2/chapter10.md)
* [11장. Structural variant calling과 절단점](part2/chapter11.md)

### Part 3. 전사체 시퀀싱과 RNA 변형

* [12장. 일루미나 bulk RNA-seq의 라이브러리 선택과 rRNA 제거](part3/chapter12.md)
* [13장. 팩바이오 Iso-Seq와 전장 전사산물](part3/chapter13.md)
* [14장. 나노포어 RNA 시퀀싱과 FLAIR 분석](part3/chapter14.md)
* [15장. GLORI-seq와 m⁶A의 위치별 정량](part3/chapter15.md)
* [16장. MeRIP-seq와 m⁶A가 풍부한 RNA 구간](part3/chapter16.md)

### Part 4. 단일세포와 spatial transcriptomics

* [17장. 10x Genomics Chromium과 단일세포 RNA 시퀀싱(RNA-seq)](part4/chapter17.md)
* [18장. BD Rhapsody와 마이크로웰](part4/chapter18.md)
* [19장. Visium과 Xenium의 조직 내 RNA 측정](part4/chapter19.md)
* [20장. MERFISH의 형광 바코드](part4/chapter20.md)

### Part 5. 염색질과 유전자 발현 조절

* [21장. ATAC-seq와 열린 염색질](part5/chapter21.md)
* [22장. ChIP-seq와 단백질에 결합한 DNA](part5/chapter22.md)
* [23장. CUT&RUN과 표적 주변의 DNA 절단](part5/chapter23.md)
* [24장. CUT&Tag와 항체로 지정한 표지 위치](part5/chapter24.md)
* [25장. 단일세포 멀티오믹스와 RNA 발현](part5/chapter25.md)
* [26장. Hi-C와 유전체의 공간 접촉](part5/chapter26.md)

### Part 6. 단백질체 분석 기술

* [27장. Olink와 근접 연장 분석법](part6/chapter27.md)
* [28장. SomaScan과 SomaSeq의 DNA 압타머](part6/chapter28.md)
* [29장. CITE-seq와 단일세포 단백질 측정](part6/chapter29.md)

### Part 7. 유전자 발현 조절의 실험적 검증

* [30장. MPRA의 원리와 실험 설계](part7/chapter30.md)
* [31장. 배양 세포에서의 Perturb-seq](part7/chapter31.md)
* [32장. 생체 내 Perturb-seq와 세포 유형별 반응](part7/chapter32.md)

---

## 라이선스

이 책은 [CC BY-NC-ND 4.0](https://creativecommons.org/licenses/by-nc-nd/4.0/deed.ko) 라이선스를 따른다. 출처를 밝히면 비상업적 목적으로 원문 그대로 공유할 수 있다. 상업적 이용과 변경한 2차 저작물의 배포는 허용하지 않는다. 자세한 내용은 [LICENSE](LICENSE)를 참고한다.

다른 저작물에서 가져온 그림과 자료는 원래 라이선스를 따른다.
