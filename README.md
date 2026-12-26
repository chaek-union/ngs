# 차세대 시퀀싱의 원리와 응용

저자: [안준용 (Joon-Yong An), 고려대학교](https://joonanlab.github.io/team/)

*마지막 수정: 2026년 12월 26일*

---

## 이 책에 대하여

같은 사람의 DNA를 두 번 읽었는데 한쪽 결과에서만 긴 반복 서열의 길이를 알 수 있었다고 해 보자. 두 실험에서 읽은 염기의 총수는 같다. 차이는 한 번에 읽은 서열인 read의 길이에 있다. 짧은 read가 반복 구간 안에서 시작해 그 안에서 끝나면 같은 서열이 몇 번째로 반복된 자리인지 알기 어렵다. 반복 구간을 지나 양쪽의 고유한 서열까지 담은 read라면 두 경계 사이의 거리를 잴 수 있다. 한 분자에서 어느 범위까지 함께 읽었는지가 답을 바꾼다. 여러 DNA 분자의 서열을 병렬로 읽는 기술을 차세대 시퀀싱(next-generation sequencing, NGS)이라고 한다. 장비마다 분자를 읽는 방식이 다르고 같은 분자에서 얻을 수 있는 정보도 다르다.

RNA를 읽을 때는 분자가 어디에서 왔는지도 궁금하다. 조직에서 특정 유전자의 발현량이 두 배로 늘었다고 해 보자. 같은 종류의 세포가 각각 더 많은 RNA를 만들었을 수 있다. 그 유전자를 활발히 발현하는 세포의 비율이 늘었을 수도 있다. 조직 전체의 발현량만으로는 두 경우를 구별하기 어렵다. 세포마다 RNA에 다른 표지를 붙이면 세포별 발현량을 비교할 수 있다. 조직 안에서 RNA 분자의 위치까지 측정하면 어떤 세포들이 이웃하는지도 알 수 있다. 한 유전자의 RNA에서 변형된 자리가 여럿 보일 때는 그 변형들이 같은 분자에 함께 있는지, 서로 다른 분자에서 따로 관측된 것인지 구분해야 한다.

DNA 조각의 양 끝은 실험에 따라 다른 정보를 준다. 어떤 실험에서는 한 단백질의 양옆에서 DNA가 잘린 자리를 알려 준다. 또 다른 실험에서는 핵 안에서 가까이 있던 두 구간이 어디인지 알려 준다. 두 끝을 유전체에 표시한 점은 같아 보여도 그 점을 만든 사건은 다르다. 유전자의 발현을 조절하는 구간을 찾으려면 이런 지도를 RNA의 양과 함께 읽어야 한다. 같은 세포에서 두 신호가 나타났는지, 서로 다른 세포에서 얻은 자료를 합쳤는지에 따라 결론이 달라진다. 가령 조직 전체에서 DNA가 열려 있는 곳과 발현량이 높은 유전자가 가까워도 두 신호가 서로 다른 세포에서 왔을 수 있다. 이 책은 DNA와 RNA의 기본 구조를 배운 독자가 시퀀싱 자료를 처음 해석할 때 어떤 분자에서 무엇을 측정했는지 짚어 가며 읽도록 썼다.

---

## 연구 사례 읽기

각 장 끝에는 논문에 실린 자료를 해석하는 절이 있다. [연구 사례로 읽기](visuals.html#1/study)에서 장을 바꾸면 다른 기술의 사례로 바로 넘어간다. 일루미나 연구에서는 DNA 조각의 양 끝이 놓인 방향에서 뒤집힌 구간을 찾는다. 나노포어 RNA 연구에서는 참조 목록에 없던 엑손 조합이 절반을 넘는데도 이 조합에 배정된 read가 전체 배정량의 13%에 그친 이유를 살펴본다.

앞에서 계산을 연습할 때는 가정한 수치를 쓴다. 연구 사례를 읽을 때는 어떤 표본에서 무엇을 셌는지, 비율을 구할 때 분모는 무엇인지 논문의 그림과 표에서 확인해 보자. 로슈 SBX의 읽은 깊이는 개발사가 공개한 기술 보고서에 나온 값이다.

## 목차

[그림과 애니메이션으로 읽기](visuals.html)에서 장별 본문과 그림, 기술별 애니메이션을 함께 볼 수 있다. 설계도에는 각 그림의 구성과 장면 순서를 적었다.

* 1부. 시퀀싱 기술
  * [1장. 일루미나(Illumina)의 합성 기반 시퀀싱](part1/chapter1.md)
  * [2장. 팩바이오(PacBio)의 HiFi 시퀀싱](part1/chapter2.md)
  * [3장. 울티마 지노믹스(Ultima Genomics)의 플로 시퀀싱](part1/chapter3.md)
  * [4장. 옥스퍼드 나노포어(Oxford Nanopore)의 전류 측정](part1/chapter4.md)
  * [5장. 로슈(Roche)의 확장 시퀀싱(SBX)](part1/chapter5.md)
* 2부. 단일세포와 조직 분석의 응용 기술
  * [6장. 10x Genomics Chromium과 단일세포 RNA 시퀀싱(RNA-seq)](part2/chapter6.md)
  * [7장. BD Rhapsody와 마이크로웰](part2/chapter7.md)
  * [8장. Visium과 Xenium의 조직 내 RNA 측정](part2/chapter8.md)
  * [9장. MERFISH의 형광 바코드](part2/chapter9.md)
* 3부. 전장 유전체 시퀀싱(WGS) 분석
  * [10장. 참조 유전체 정렬(Alignment)](part3/chapter10.md)
  * [11장. 유전체 조립(Assembly)](part3/chapter11.md)
  * [12장. 작은 변이 검출(Small variant calling)](part3/chapter12.md)
  * [13장. 여러 표본의 공동 변이 검출(Joint calling)](part3/chapter13.md)
  * [14장. 위상 결정(Phasing)](part3/chapter14.md)
  * [15장. Structural variant calling과 절단점](part3/chapter15.md)
* 4부. RNA-seq 키트와 분석
  * [16장. 일루미나 bulk RNA-seq의 라이브러리 선택과 rRNA 제거](part4/chapter16.md)
  * [17장. 팩바이오 Iso-Seq와 전장 전사산물](part4/chapter17.md)
  * [18장. 나노포어 RNA 시퀀싱과 FLAIR 분석](part4/chapter18.md)
* 5부. RNA의 m⁶A 변형
  * [19장. GLORI-seq와 m⁶A의 위치별 정량](part5/chapter19.md)
  * [20장. MeRIP-seq와 m⁶A가 풍부한 RNA 구간](part5/chapter20.md)
* 6부. 염색질과 유전자 발현 조절
  * [21장. ATAC-seq와 열린 염색질](part6/chapter21.md)
  * [22장. ChIP-seq와 단백질에 결합한 DNA](part6/chapter22.md)
  * [23장. CUT&RUN과 표적 주변의 DNA 절단](part6/chapter23.md)
  * [24장. CUT&Tag와 항체로 지정한 표지 위치](part6/chapter24.md)
  * [25장. 단일세포 멀티오믹스와 RNA 발현](part6/chapter25.md)
  * [26장. Hi-C와 유전체의 공간 접촉](part6/chapter26.md)

---

## 라이선스

이 책은 [CC BY-NC-ND 4.0](https://creativecommons.org/licenses/by-nc-nd/4.0/deed.ko) 라이선스를 따른다. 출처를 밝히면 비상업적 목적으로 원문 그대로 공유할 수 있다. 상업적 이용과 변경한 2차 저작물의 배포는 허용하지 않는다. 자세한 내용은 [LICENSE](LICENSE)를 참고한다.

다른 저작물에서 가져온 그림과 자료는 원래 라이선스를 따른다.
