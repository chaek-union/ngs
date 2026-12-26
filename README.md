# 차세대 시퀀싱의 원리와 응용

저자: [안준용 (Joon-Yong An), 고려대학교](https://joonanlab.github.io/team/)

*마지막 수정: 2026년 12월 26일*

---

## 이 책에 대하여

사람의 DNA를 읽은 결과가 다음과 같았다.

`CAGCAGCAGCAGCAG`

세 염기 CAG가 다섯 번 되풀이된다. 이 사람의 DNA에도 CAG가 다섯 번 연달아 있을까?

여섯 번을 써 놓고 맨 앞의 CAG를 가리면 위와 똑같은 서열이 된다. 스무 번을 써 놓고 가운데 다섯 번만 보여 주어도 마찬가지다. 다섯 번까지 세는 동안 한 번도 CAG 이외의 서열을 만나지 못했다. 적어도 다섯 번이라는 데까지는 틀림없다. 문제는 읽기 시작한 곳이 과연 첫 번째 C였느냐는 것이다.

같은 DNA에서 좀 더 길게 읽은 서열이 하나 있다.

`TTC CAG CAG CAG CAG CAG CAG CAG GTC`

세 염기씩 띄어 쓰니 왼쪽 끝의 TTC가 눈에 띈다. 그다음부터 CAG가 일곱 번 이어지다가 GTC로 바뀐다. 이 DNA 조각에서는 어디서부터 어디까지 세면 되는지 알 수 있다.

염기의 순서를 알아내는 일을 시퀀싱(sequencing)이라고 한다. 한 번에 읽어 낸 서열 하나가 read다. 차세대 시퀀싱(next-generation sequencing, NGS) 장비는 수많은 DNA 조각의 서열을 한꺼번에 읽는다. 그런데 처음처럼 CAG만 다섯 번 적힌 read를 백 개 얻어도 반복 횟수는 알 수 없다. 그 수를 일곱으로 정할 수 있었던 것은 앞뒤로 다른 서열을 조금씩 더 읽었기 때문이다.

RNA를 읽을 때는 서열을 더 길게 알아내도 풀리지 않는 문제가 있다. 조직에서 어떤 유전자의 RNA가 열 분자 검출되었다. 한 세포에 열 분자가 다 들어 있었을까, 열 세포에 한 분자씩 들어 있었을까? 열 분자의 서열이 같다면 처음부터 끝까지 다 읽어도 둘을 구별할 수 없다. 그래서 세포별로 RNA를 나눌 수 있을 때, 같은 세포에서 나온 분자에 공통의 표지를 붙여 둔다. 여러 세포의 RNA를 섞어서 읽은 뒤에도 표지를 보고 어느 분자들이 한 세포에 있었는지 알 수 있다.

실험자가 붙인 표지도 염기서열이다. RNA를 DNA로 옮겨 읽은 파일에는 표지와 원래 서열이 똑같이 A, C, G, T로 적혀 있다. 어디까지가 표지인지 알려면 실험자가 RNA의 어느 쪽에 몇 염기를 덧붙였는지 알아야 한다.

단백질에 붙는 항체에도 짧은 DNA를 달 수 있다. 서로 다른 단백질을 알아보는 항체에 저마다 다른 서열을 달아 두었다고 하자. 세포에 붙은 항체를 모아 DNA를 읽으면 세포 표면에 어떤 단백질이 있었는지 짐작할 수 있다. 그런데 붙지 않고 떠다니던 항체가 하나 섞여 들어왔다. 같은 종류의 항체에는 같은 서열이 달려 있다. 읽어 낸 서열만 보고 그 하나를 가려낼 수 있을까?

이 책은 DNA와 RNA의 구조를 배운 독자를 위해 썼다. 파일에 똑같이 A로 적힌 염기라도 하나는 유전자의 일부이고 다른 하나는 세포를 구별하려고 붙인 표지의 일부일 수 있다. 그래서 각 장에서는 서열을 해석하기에 앞서 표본을 어떻게 준비했는지부터 살펴본다.

---

## 연구 사례 읽기

각 장 끝에는 실제 논문의 그림과 표를 읽는 절이 있다. 일루미나 연구에서는 같은 사람의 DNA를 길게 자른 시료와 짧게 자른 시료를 비교한다. 긴 조각으로는 DNA가 얼마나 짧아졌는지 추정할 수 있었다. 그런데 짧은 조각을 읽고 나서야 두 결실 사이의 DNA가 참조 서열과 반대 방향으로 이어진다는 사실을 알아냈다.

나노포어 RNA 연구에서는 새로 발견한 엑손 조합이 전체 조합의 절반을 넘는다. 그런데 이들에 배정된 read는 전체의 13%에 그친다. 엑손 조합의 가짓수와 각 조합을 읽은 횟수를 구분하면 두 수치가 어떻게 함께 나왔는지 이해할 수 있다. [연구 사례로 읽기](visuals.html#1/study)에서 장별 사례를 고를 수 있다.

본문의 계산 예에서는 이해를 돕기 위해 수치를 가정했다. 연구 사례에는 논문에서 보고한 수치를 썼다. 로슈 SBX의 시퀀싱 깊이는 개발사가 공개한 기술 보고서에서 인용했다.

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
  * [13장. 여러 샘플에서 변이 검출하기(Joint calling)](part3/chapter13.md)
  * [14장. 같은 염색체에 있는 유전변이 찾기(Haplotype phasing)](part3/chapter14.md)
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
* 7부. NGS를 이용한 단백질체 분석
  * [27장. Olink와 근접 연장 분석법](part7/chapter27.md)
  * [28장. SomaScan과 SomaSeq의 DNA 압타머](part7/chapter28.md)
  * [29장. CITE-seq와 단일세포 단백질 측정](part7/chapter29.md)
* 8부. 유전자 발현 조절의 실험적 검증
  * [30장. MPRA의 원리와 실험 설계](part8/chapter30.md)
  * [31장. 배양 세포에서의 Perturb-seq](part8/chapter31.md)
  * [32장. 생체 내 Perturb-seq와 세포 유형별 반응](part8/chapter32.md)

---

## 라이선스

이 책은 [CC BY-NC-ND 4.0](https://creativecommons.org/licenses/by-nc-nd/4.0/deed.ko) 라이선스를 따른다. 출처를 밝히면 비상업적 목적으로 원문 그대로 공유할 수 있다. 상업적 이용과 변경한 2차 저작물의 배포는 허용하지 않는다. 자세한 내용은 [LICENSE](LICENSE)를 참고한다.

다른 저작물에서 가져온 그림과 자료는 원래 라이선스를 따른다.
