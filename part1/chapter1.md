# 1장. 일루미나(Illumina)의 합성 기반 시퀀싱

일루미나(Illumina) 시퀀싱 기술은 지난 10년간 가장 널리 쓰여 온 유전체 해독 기술이다. 대규모 전장 유전체 시퀀싱부터 RNA-seq, 단일세포 전사체, 염색질 분석까지 오늘날 오믹스 데이터의 대부분이 일루미나 장비에서 나온다. 이 기술은 중합효소가 주형 DNA의 염기 순서에 따라 새 가닥을 합성하는 과정을 형광 신호로 읽어 내는 합성 기반 시퀀싱 방식을 쓴다. 길이가 수백 bp인 짧은 DNA 조각 수억 개를 동시에 읽어 높은 염기 정확도와 방대한 처리량을 얻는다. 장비가 염기를 판독하는 원리를 따라가기 위해 같은 위치를 잇달아 찍은 사진 3장을 들여다본다고 해 보자. 첫 장에서 밝았던 점이 둘째 장에서도 밝고 셋째 장에서도 여전히 밝다. 3장을 시간 순서대로 놓고 보면 한 점이 줄곧 빛나고 있었던 것 같다. 실은 첫 사진을 찍고 나서 그 빛을 내던 형광 표지를 떼어 냈고 둘째 사진을 찍은 뒤에도 같은 과정을 거쳤다. 같은 위치에서 같은 빛을 3번 보았지만 빛을 낸 표지는 그때마다 새로 들어왔다. 만일 사진 속의 빛이 아데닌(A)을 붙일 때 나는 빛이라면 3번의 촬영으로 알아낸 서열은 AAA다. 사진 한 장에는 이런 점이 수없이 많고 이웃한 두 점에서 전혀 다른 서열을 읽기도 한다. 서로 다른 DNA가 어떻게 사진 속에서 저마다 한 점씩을 차지하게 되었을까?

---

## 전기영동에서 보인 길이와 원래 DNA 조각의 길이

연구자가 시퀀싱을 의뢰하면서 보낸 DNA 조각의 길이는 대개 250 bp였다. 그런데 시퀀싱에 쓸 분자의 길이를 전기영동으로 재 보니 385 bp 부근에 가장 큰 피크가 나타났다. 2번 다 같은 DNA를 썼지만 길이를 잰 시점이 달랐다. 처음에 잰 것은 시료에서 얻은 DNA 조각이다. 이중가닥을 이루는 염기쌍(base pair, bp)이 한쪽 끝에서 다른 쪽 끝까지 250개라면 길이가 250 bp다. 이 조각을 인서트(insert), 그 길이를 인서트 크기(insert size)라고 한다. 시퀀싱을 하려면 DNA를 장비 안에 고정하고 중합효소가 합성을 시작할 곳도 정해 주어야 한다. 이 두 가지에 쓸 서열을 미리 만들어 DNA 조각의 양쪽에 붙이는데 이렇게 덧붙이는 DNA가 어댑터(adapter)다. 어댑터까지 붙여서 시퀀싱할 수 있게 준비한 분자들을 통틀어 라이브러리(library)라고 한다. 두 번째로 길이를 쟀을 때는 이미 어댑터를 붙인 뒤였다. 왼쪽과 오른쪽의 어댑터 길이(adapter size)를 합해 135 bp라면 가운데 인서트 250 bp에 135 bp를 더해 385 bp가 된다. 전기영동 결과에서 라이브러리 크기(library size)라고 할 때는 대개 이렇게 완성한 분자의 길이를 가리킨다.

<iframe src="../assets/animations/ch01-three-lengths.html" title="인서트 길이와 라이브러리 길이" loading="lazy" style="display:block;width:100%;height:470px;margin:1.5em 0 1em;border:0">

![인서트 길이와 라이브러리 길이](../assets/animations/ch01-three-lengths.png)

</iframe>

전체 385 bp 중 250 bp가 인서트다. 따라서 두 어댑터를 합한 길이는 135 bp다.

이 예에서 쓴 135 bp는 Nextera XT의 이중 인덱스 어댑터 양쪽을 합해 어림한 길이이므로 모든 키트에 그대로 적용해 인서트 길이를 역산할 수는 없다([일루미나 Nextera XT 기술 노트](https://assets.illumina.com/content/dam/illumina-marketing/documents/products/technotes/nextera-xt-troubleshooting-technical-note.pdf#page=5)). 키트마다 어댑터의 길이가 다르고 전기영동에서 보이는 길이조차 실제와 다를 수 있다. 인서트 없이 이중 인덱스 어댑터끼리 이어진 분자는 약 136 bp인데도 전기영동에서는 150 bp 가까이로 보이기도 한다([TruSeq Stranded RNA 설명서](https://knowledge.illumina.com/library-preparation/rna-library-prep/library-preparation-rna-library-prep-faq-list/000001155)). 전기영동 곡선의 385 bp 주 피크 왼쪽을 유심히 보면 유난히 짧은 분자들이 또 하나의 피크를 이루기도 한다. 방금 본 것처럼 어댑터끼리만 연결된 어댑터 이합체(adapter dimer)가 그 원인일 수 있다. 이런 분자도 플로셀에 붙어 사진에는 분명히 한 점이 찍히는데 정작 그 점에서 읽을 수 있는 시료의 DNA는 하나도 없다([일루미나 어댑터 이합체 안내](https://knowledge.illumina.com/library-preparation/general/library-preparation-general-faq-list/000006540)). 한편 유전자 발현량을 다루는 논문에서도 ‘라이브러리 크기’라는 말을 쓴다. 단위가 bp인지 read인지 보면 두 뜻을 구별하기 쉬우며 수백만 read라고 적혀 있으면 한 표본에서 얻은 read의 수를 뜻한다.

---

## 어댑터의 공통 서열과 표본별 인덱스

두 사람에게서 얻은 DNA를 섞어 한꺼번에 읽는 상황을 가정해 보자. 두 사람의 유전체에는 서열이 똑같은 구간이 많아 그중 같은 구간에서 양 끝까지 일치하는 조각이 하나씩 나올 수 있다. 이 두 조각은 250 bp를 한 염기도 틀리지 않고 읽어도 누구의 것인지 구별할 수 없다. 두 조각이 서로 다른 시험관에 들어 있을 때는 시험관에 적힌 이름을 보면 된다. 섞은 뒤에도 구별하려면 시험관마다 다른 짧은 염기서열을 정해 안에 든 DNA에 미리 붙여 두어야 한다. 표본의 이름 역할을 하는 이 서열을 인덱스(index)라고 한다. 어댑터에는 표본마다 다른 인덱스 외에 모든 표본에 공통으로 쓰는 서열도 들어 있다. 이 공통 서열 덕분에 서로 다른 사람의 DNA를 같은 표면에 고정하고 같은 프라이머로 읽을 수 있다.

TruSeq 단일 인덱스 키트는 공통으로 쓰는 TruSeq Universal Adapter 하나와 번호를 매긴 여러 Index Adapter로 구성된다([TruSeq 단일 인덱스 어댑터 목록](https://support-docs.illumina.com/SHARE/AdapterSequences/Content/SingleIndexes.htm)). 어느 표본이든 첫 번째 올리고뉴클레오타이드를 공통으로 쓰고 그 짝으로는 표본마다 번호가 다른 것을 택한다. 여기서 universal은 이 키트에서 여러 표본이 공유한다는 뜻이며 다른 키트에는 그 키트에 맞는 공통 서열이 따로 있다. TruSeq 어댑터에서는 짧은 두 가닥이 일부만 짝을 이루고 나머지는 Y자 모양으로 벌어져 있다([TruSeq Stranded mRNA 참고서](https://support.illumina.com/content/dam/illumina-support/documents/documentation/chemistry_documentation/samplepreps_truseq/truseq-stranded-mrna-workflow/truseq-stranded-mrna-workflow-reference-1000000040498-00.pdf#page=6), 6쪽). 이것이 DNA 조각 양 끝에 180도 회전 대칭으로 처음 붙이는 어댑터의 모습이다(**그림1-1a**). 복제를 마친 라이브러리 분자의 한 가닥을 5′에서 3′ 방향으로 따라가면 P5, Read 1 프라이머 결합 부위, 인서트, Read 2 프라이머 결합 부위, i7, P7 순서로 각 서열이 나타난다(**그림1-1b**).

![TruSeq Y자형 어댑터와 일루미나 라이브러리 분자의 구간 순서](../assets/figures/ch01_fig01_library_structure.png)

**그림 1-1. TruSeq Y자형 어댑터와 일루미나 라이브러리 분자의 구간 순서.** (a) 인서트 양 끝에 같은 TruSeq Y자형 어댑터를 180도 회전 대칭으로 붙인 단일 인덱스 예다. 공통 가닥(Universal Adapter, 바깥쪽 말단이 5′)과 표본별 가닥(Index Adapter, 바깥쪽 말단이 3′)은 인서트와 맞닿은 짧은 구간만 염기쌍을 이루고 바깥쪽은 단일가닥 팔로 벌어진다. 프라이머 결합 부위는 염기쌍을 이룬 줄기에서 벌어진 팔 안쪽까지 이어진다. (b) 복제를 마친 라이브러리 분자의 한 가닥을 5′에서 3′ 방향으로 펼친 구간 순서다. 단일 인덱스는 P7 쪽에 i7 하나를 두고 이중 인덱스는 P5 쪽에 i5를 하나 더 둔다. 각 구간의 길이는 실제 염기 수에 비례하지 않는다.

양쪽 끝의 P5와 P7은 플로셀 표면에 있는 상보 서열과 결합하고 인서트 바로 옆에는 프라이머가 결합한다. 이 예에서 표본을 식별할 인덱스는 P7 쪽의 i7 하나다. [이중 인덱스 라이브러리](https://knowledge.illumina.com/library-preparation/general/library-preparation-general-faq-list/000005669)에서는 P5 쪽에 i5를 하나 더 넣어 두 인덱스의 조합으로 표본을 구별한다.

<iframe src="../assets/animations/ch01-library-map.html" title="두 표본의 공통 어댑터 서열과 서로 다른 인덱스" loading="lazy" style="display:block;width:100%;height:470px;margin:1.5em 0 1em;border:0">

![두 표본의 공통 어댑터 서열과 서로 다른 인덱스](../assets/animations/ch01-library-map.png)

</iframe>

이중 인덱스 설계에서 P5 쪽에는 i5가, P7 쪽에는 i7이 있다. 이 배치는 구간의 순서만 나타낸다.

---

## 플로셀의 한 점에 모인 DNA

두 사람의 DNA를 섞어도 플로셀(flow cell)에 결합하는 방식은 같다. 플로셀은 DNA를 합성하고 사진을 찍는 얇은 판이다. 표면에 짧은 DNA 가닥이 빽빽하게 붙어 있는데 어댑터의 한쪽 끝이 이 가닥과 염기쌍을 이룬다. 이렇게 고정한 DNA를 표면에서 여러 번 복제하면 같은 서열을 가진 가닥들이 좁은 범위에 모인다. 이 무리를 클러스터(cluster)라고 한다. 전통적인 다리 증폭(bridge amplification)에서는 한쪽 끝이 고정된 가닥이 다리처럼 휘어져 다른 쪽 끝도 표면과 결합하므로 복제한 가닥이 멀리 흩어지지 않는다. 구부러진 가닥을 본떠 새 가닥을 합성한 다음 두 가닥을 분리해도 저마다 한쪽 끝은 표면에 고정돼 있다. 한 가닥이 뻗을 수 있는 거리 안에서만 복제가 거듭되므로 같은 서열을 가진 가닥들은 서로 가까이 모인다. 표면에 규칙적으로 홈이 파인 플로셀도 있다([일루미나 패턴 플로셀 안내](https://sapac.illumina.com/science/technology/next-generation-sequencing/sequencing-technology/patterned-flow-cells.html)). 한 홈에서 서로 다른 분자가 함께 증폭되면 두 주형에서 서로 다른 염기를 합성할 때 신호가 섞인다. [배제 증폭](https://jp.illumina.com/content/dam/illumina-support/courses/examp-cluster-workflow/story_content/external_files/ExAmp_Transcript.pdf#page=1)(exclusion amplification, ExAmp)에서는 먼저 결합한 분자가 빠르게 증폭되어 다른 분자가 결합할 공간이 줄어든다. 그러면 한 홈에서 읽은 서열이 한 분자에서 유래했을 가능성이 커진다.

<iframe src="../assets/animations/ch01-cluster-growth.html" title="한 분자에서 자란 클러스터가 한 점으로 보이는 이유" loading="lazy" style="display:block;width:100%;height:470px;margin:1.5em 0 1em;border:0">

![한 분자에서 자란 클러스터가 한 점으로 보이는 이유](../assets/animations/ch01-cluster-growth.png)

</iframe>

플로셀의 좁은 구역에서 DNA가 여러 차례 복제된다. 같은 방향의 가닥들을 함께 읽을 때 여러 가닥에서 나온 형광이 사진에는 한 점으로 보인다.

DNA 한 가닥에서 나오는 형광은 약하지만 한 클러스터에 모인 수많은 가닥이 동시에 같은 염기를 받아들이면 카메라에 밝은 점이 찍힐 만큼 빛이 강해진다. 처음 사진에서 본 한 점이 바로 이 클러스터다. 클러스터의 가닥들은 어댑터를 포함해 길이가 385 bp다. 첫 사진에 인서트의 첫 염기가 찍히려면 중합효소가 어댑터의 끝에서 정확히 합성을 시작해야 한다.

---

## 프라이머의 3′ 끝과 첫 번째로 읽는 염기

중합효소는 어디서부터 합성을 시작할지 스스로 정하지 못하므로 새 뉴클레오타이드를 연결할 DNA 가닥이 이미 있어야 한다. 그래서 주형 DNA에 짧은 가닥을 미리 결합시키는데 이 짧은 DNA가 시퀀싱 프라이머(sequencing primer)다. 중합효소는 프라이머 끝에 있는 3′ 수산기(3′-OH)에 다음 뉴클레오타이드를 연결한다. 인서트의 첫 염기부터 읽으려면 프라이머의 3′ 끝이 어댑터의 마지막 염기와 짝을 이루도록 설계한다. 바로 다음에 주형의 T가 있으면 중합효소는 그 T와 짝을 이루는 A를 프라이머에 붙이고 첫 사진에 이 A의 형광이 찍힌다. 이처럼 주형에 프라이머가 결합해 합성을 시작할 수 있게 되는 과정을 프라이밍(priming)이라고 한다. 클러스터를 만드는 단계에서 이미 프라이밍이 끝나므로 Read 1의 첫 주기에 기록하는 A는 프라이머 다음에 새로 붙인 첫 염기다([일루미나 표준 Read 1 안내](https://support-docs.illumina.com/SHARE/IndexedSeq/Content/SHARE/IndexedSequencing/SingleIndexSeq.htm)).

<iframe src="../assets/animations/ch01-first-base.html" title="프라이머 다음에 처음 읽는 염기" loading="lazy" style="display:block;width:100%;height:470px;margin:1.5em 0 1em;border:0">

![프라이머 다음에 처음 읽는 염기](../assets/animations/ch01-first-base.png)

</iframe>

첫 4염기를 분자 표지로 따로 기록하면 5번째 주기에 읽은 염기가 표본 서열의 첫 염기가 된다.

첫 주기에 A를 읽었다고 해서 파일의 서열도 A로 시작하리라는 보장은 없다. 프라이머 결합 부위와 인서트 사이에 4염기 길이의 분자 표지(unique molecular identifier, UMI)가 있는 경우를 생각해 보자. 처음 4주기에는 표지를 읽고 5번째 주기부터 사람의 DNA를 읽는다. BCL Convert의 주기 설정에서 맨 앞 4염기를 분자 표지로 따로 분류하면 파일의 서열은 5번째 주기에 판독한 염기로 시작한다([BCL Convert 표본 명세서 안내](https://support-docs.illumina.com/SW/BCL_Convert/Content/SW/BCLConvert/SampleSheets_swBCL.htm)). 이때 주형이 TTT처럼 같은 염기가 이어진 구간이라면 첫 사진을 찍기 전에 A가 여러 개 한꺼번에 연결되지 않도록 합성을 제어하는 화학적 장치가 필요하다.

---

## 합성 주기와 염기 판정

중합효소는 4종류의 뉴클레오타이드 중에서 주형에 맞는 것을 골라 새 가닥에 붙인다. 주형의 첫 3염기가 TTT라면 골라 쓸 것은 3번 다 A다. 일루미나는 이 반응이 A 하나를 붙일 때마다 멎도록 뉴클레오타이드의 구조를 바꿨다. 첫 번째 A는 프라이머 끝의 3′ 수산기에 연결되고 그다음에는 방금 붙인 A의 3′ 수산기에 두 번째 A가 연결될 차례다. 그런데 일루미나의 뉴클레오타이드에서는 3′ 수산기가 다시 떼어 낼 수 있는 화학기로 막혀 있다([일루미나 Q 점수 기술 노트](https://www.illumina.com/Documents/products/technotes/technote_Q-Scores.pdf#page=2), 2쪽). 그래서 A 하나가 붙을 때마다 합성이 멎는다. 이런 뉴클레오타이드를 가역적 종결자(reversible terminator)라고 한다. 일루미나의 [합성 기반 시퀀싱](https://www.illumina.com/science/technology/next-generation-sequencing/sequencing-technology.html)(sequencing by synthesis, SBS)에서는 합성이 멎은 사이에 사진을 찍는다. 촬영이 끝나면 형광 표지와 3′ 수산기를 막던 화학기를 떼어 낸다. 두 번째 A가 붙으면 합성이 다시 멎고 카메라는 같은 위치에서 A에 해당하는 신호를 또 기록하며 이 과정을 한 번 더 반복하면 처음에 본 사진 3장을 얻는다.

**그림1-2b**의 고리를 한 바퀴 돌 때마다 새 가닥에 염기 하나가 늘고 사진이 한 번 찍힌다. 주형이 TTT이면 고리를 3번 돌아 **그림1-2c**의 사진을 얻는다.

![클러스터에서 되풀이되는 결합, 촬영, 제거](../assets/figures/ch01_fig02_synthesis_cycle.png)

**그림 1-2. 염기를 하나씩 붙이고 멈춰 찍는 합성 주기.** (a) 플로셀 표면의 클러스터 하나를 확대했다. 같은 서열의 가닥이 모여 있어 같은 주기에 같은 색으로 빛난다. (b) 주기 1의 세 단계다. 3′ 끝이 막힌 A가 붙으면 합성이 멎고 그 사이에 사진을 찍는다. 형광 표지와 차단기를 떼어 내면 3′-OH가 드러나 주기 2에서 다음 A가 붙을 수 있다. (c) 주형 TTTG의 처음 3염기를 읽는 동안 같은 곳을 3번 찍은 사진이다. 회색 점은 이때 A의 신호가 없는 다른 클러스터다. 가운데 클러스터는 매번 같은 색으로 빛나므로 사진의 순서를 함께 보아야 AAA가 된다. 형광의 색은 실제 장비의 색이 아니다.

<iframe src="../assets/animations/ch01-sbs.html" title="형광 신호 3번으로 읽은 AAA" loading="lazy" style="display:block;width:100%;height:470px;margin:1.5em 0 1em;border:0">

![형광 신호 3번으로 읽은 AAA](../assets/animations/ch01-sbs.png)

</iframe>

사진 한 장에서는 지금 첫째 A를 읽었는지 셋째 A를 읽었는지 알 수 없다. 같은 클러스터에서 3주기에 걸쳐 얻은 사진을 순서대로 대조해야 AAA를 읽었다고 말할 수 있다.

사진에 기록된 형광 신호로 새로 붙은 염기를 알아내는 일을 염기 판정(base calling)이라고 한다. 장비마다 형광을 측정하는 채널의 수가 다르며 여러 채널에서 측정한 밝기를 조합해 염기 하나를 판정하기도 한다. 한 클러스터 안에서도 중합효소가 모두 똑같은 속도로 일하지는 않는다. 주형의 서열이 TTTG라면 4번째 주기에 어느 가닥은 벌써 C를 붙이는데 한 주기 늦은 가닥은 아직 A를 붙이고 있을 수 있다. 그러면 사진 속 한 점에서 이웃한 두 염기의 신호를 함께 검출하게 된다.

---

## 4개 염기를 2채널로 구별하는 방법

처음에 본 사진 3장을 AAA로 읽으려면 그 빛이 A를 뜻한다는 사실을 미리 알아야 한다. 어떤 장비에서 찍은 사진인지 모른다면 두 채널에 모두 빛이 들어왔다는 기록만으로는 A와 C조차 구별할 수 없다. 먼저 HiSeq의 4채널 방식을 생각해 보자. 한 주기 동안 4종류의 형광을 구별해 4개 영상을 얻고 같은 위치에서 어느 채널의 신호가 두드러졌는지 보면 어떤 염기가 들어왔는지 가려낼 수 있다([일루미나 염기 다양성 안내](https://support.illumina.com/ko-kr/bulletins/2016/07/what-is-nucleotide-diversity-and-why-is-it-important.html)). 여기서 채널은 검출기가 구별해 기록하는 빛의 파장 대역이며 한 채널의 밝기를 재는 데에도 광자가 많이 쓰인다. 두 채널을 쓰는 장비에서는 각 채널에 빛이 들어왔는지를 따로 기록한다. 첫째 채널만 밝거나 둘째 채널만 밝을 수 있고 두 채널이 다 밝을 수도 있다. 이 3가지 경우만으로는 염기 하나를 표시할 방법이 부족하지만 이미 클러스터가 있다고 확인한 위치라면 두 채널이 모두 어둡다는 사실도 한 가지 신호로 쓸 수 있다. 두 채널이 다 밝을 때 어느 염기로 판정하는지 **표1-1**에 기종별로 비교했다.

**표 1-1. 일루미나 장비가 한 주기의 형광을 염기로 읽는 방식.** 각 염기를 판정할 때 기대하는 신호의 조합을 적었다.

| 장비와 시약 | 채널 수 | A | C | G | T |
|---|---|---|---|---|---|
| HiSeq 2500, 기존 MiSeq | 4 | A 전용 | C 전용 | G 전용 | T 전용 |
| NovaSeq 6000 | 2 | 적색과 녹색 | 적색 | 둘 다 어두움 | 녹색 |
| NovaSeq X와 X Plus | 2 | 청색 | 청색과 녹색 | 둘 다 어두움 | 녹색 |
| NextSeq 1000, 2000 표준 시약 | 2 | 청색과 녹색 | 청색 | 둘 다 어두움 | 녹색 |
| NextSeq 1000, 2000 XLEAP 시약 | 2 | 청색 | 청색과 녹색 | 둘 다 어두움 | 녹색 |

<iframe src="../assets/animations/ch01-channel-calls.html" title="두 채널이 모두 밝을 때 장비별 염기 판정" loading="lazy" style="display:block;width:100%;height:470px;margin:1.5em 0 1em;border:0">

![두 채널이 모두 밝을 때 장비별 염기 판정](../assets/animations/ch01-channel-calls.png)

</iframe>

두 채널이 모두 밝은 조합을 NovaSeq 6000은 A로, NovaSeq X는 C로 읽는다.

NovaSeq 6000에서는 두 채널이 다 밝을 때 A로 판정한다([일루미나 NovaSeq 6000 설명](https://knowledge.illumina.com/instrumentation/novaseq-6000/instrumentation-novaseq-6000-reference_material-list/000001931)). NovaSeq X에서는 같은 조합을 C로 판정한다([일루미나 NovaSeq X 영상 설명](https://knowledge.illumina.com/instrumentation/novaseq-x-x-plus/instrumentation-novaseq-x-x-plus-reference_material-list/000007970)). NextSeq 1000과 2000은 같은 장비에 표준 시약을 쓰면 A로, XLEAP 시약을 쓰면 C로 판정한다. 이름이 비슷한 [기존 MiSeq와 MiSeq i100](https://support-docs.illumina.com/SHARE/IndexAdaptersPooling/Content/SequencingChemistry.htm)은 각각 4채널과 2채널로 채널 수부터 다르다. 실제로 측정한 밝기는 밝음과 어두움 두 값으로만 나뉘지 않는다. 두 채널의 밝기를 각각 가로축과 세로축에 놓고 클러스터마다 점을 찍으면 4개의 무리가 나타난다. 두 채널 모두 밝기가 0에 가까운 무리는 G에 해당하며 이 무리의 한가운데에 있는 점은 이웃 무리에 가까운 점보다 G라고 판정하기가 쉽다. 이처럼 어두운 신호를 G로 판정하려면 클러스터가 없는 배경과 실제 클러스터의 위치를 먼저 구분해야 한다.

---

## 초기 영상으로 클러스터를 찾는 방법

첫 사진에서 밝게 빛나던 10개의 점 가운데 다음 사진에서는 9개만 빛났다고 해 보자. 두 장을 포개면 어느 점이 어두워졌는지는 쉽게 알 수 있다. 그러나 2번 다 빛을 내지 않은 클러스터가 하나 더 있었다면 그 두 장만으로는 처음부터 비어 있던 곳과 구별하기 어렵다. 기존 MiSeq처럼 클러스터가 생기는 위치가 미리 정해지지 않은 플로셀에서는 처음 몇 주기의 영상을 겹쳐 각 점의 위치를 정한다. 이 과정(template generation)에는 장비와 시약에 따라 첫 4~7주기가 쓰인다([일루미나 템플릿 생성 안내](https://knowledge.illumina.com/instrumentation/general/instrumentation-general-reference_material-list/000001543)). 이때 만드는 것은 클러스터가 어디에 몇 개 있는지 표시한 위치 지도이며 중합효소가 따라 읽는 DNA 주형과는 쓰임이 다르다. 규칙적으로 홈을 파 놓은 패턴 플로셀에서는 클러스터가 생길 수 있는 위치를 미리 안다. 이때도 촬영한 영상과 홈의 위치를 맞춰야 하며 실제로 DNA가 증폭된 홈을 가려내야 한다. 또 같은 주기에 여러 클러스터에서 얻은 신호를 비교해야 4종류의 염기가 밝기에 따라 어떻게 구분되는지 알 수 있다.

<iframe src="../assets/animations/ch01-diversity.html" title="한 read의 염기 조성과 한 주기의 염기 조성" loading="lazy" style="display:block;width:100%;height:470px;margin:1.5em 0 1em;border:0">

![한 read의 염기 조성과 한 주기의 염기 조성](../assets/animations/ch01-diversity.png)

</iframe>

각 read에 A, C, G, T가 한 번씩 있어도 첫 주기에 모두 A를 읽을 수 있다. 시작 위치가 다른 분자들을 섞으면 첫 주기부터 4개 염기의 신호를 함께 볼 수 있다.

예를 들어 모든 클러스터에서 첫 염기로 A를 읽었다면 첫 사진으로는 A의 신호가 얼마나 밝고 클러스터마다 얼마나 다른지 알 수 있다. 그러나 같은 조건에서 T가 얼마나 밝게 보이는지, 어디까지 어두워야 G로 판정할지는 그 사진만으로 알아내기 어렵다. 모든 read가 ACGT로 시작하는 경우를 생각해 보자. 서열 하나만 보면 4개 염기가 한 번씩 골고루 나오지만 같은 주기로 묶어 보면 첫 주기에는 전부 A, 둘째 주기에는 전부 C다. 그러면 한 주기의 영상 안에서 A와 C의 신호가 어떻게 다른지 비교할 수 없다. 인덱스의 색 조합을 평가할 때도 같은 주기에 여러 클러스터에서 읽을 염기를 비교한다([일루미나 NovaSeq 6000 설명](https://knowledge.illumina.com/instrumentation/novaseq-6000/instrumentation-novaseq-6000-reference_material-list/000001931)).

---

## 표본별로 read를 구분하는 두 인덱스

두 사람의 DNA를 섞어서 읽은 결과에서 한 클러스터의 기록을 골랐다고 해 보자. 장비는 처음에 염기 150개를 읽고 이어서 8개씩 2번, 끝으로 150개를 더 읽었다. 이 가운데 두 사람의 DNA를 구별하는 데 쓴 것은 중간의 짧은 서열 2개다. 이중 인덱스를 읽는 순서를 따라가면 무엇을 읽었는지 알 수 있다. 처음과 마지막에 읽은 긴 서열이 Read 1과 Read 2, 줄여서 R1과 R2다. 그 사이에 Index 1(I1)에서 i7을, Index 2(I2)에서 i5를 읽었다([일루미나 이중 인덱스 시퀀싱 안내](https://support-docs.illumina.com/SHARE/IndexedSeq/Content/SHARE/IndexedSequencing/DualIndexSeq.htm)). 그래서 시간 순서로 두 번째로 얻은 것은 I1이고 R2는 맨 마지막이며 인덱스 길이는 이 예에서 8염기로 정했다. 첫 사람에게 배정한 인덱스가 i7은 `ACGTTCGA`, i5는 `AACCGTCA`라고 가정해 보자(설명을 위해 지은 서열이다). 이때 두 번째 인덱스가 `TGACGGTT`로 읽히더라도 이 사람의 DNA가 아니라고 바로 배제할 수는 없다. 첫 사람의 i5를 종이에 적고 그 아래에 짝이 되는 염기를 하나씩 써 보면 `TTGGCAGT`다. 아래 가닥을 5′ 끝에서 출발해 읽으려니 종이의 오른쪽부터 왼쪽으로 읽게 되며 정확히 `TGACGGTT`가 나온다. 이처럼 상보적인 가닥을 그 가닥의 방향으로 읽은 서열을 역상보 서열(reverse complement)이라 한다.

<iframe src="../assets/animations/ch01-index-orientation.html" title="i5를 어느 가닥에서 읽었을까" loading="lazy" style="display:block;width:100%;height:470px;margin:1.5em 0 1em;border:0">

![i5를 어느 가닥에서 읽었을까](../assets/animations/ch01-index-orientation.png)

</iframe>

두 서열 AACCGTCA와 TGACGGTT는 같은 i5를 서로 반대편에서 읽은 기록이다.

표본 명세서(sample sheet)에 i5를 어느 방향으로 적을지는 장비와 분석 프로그램에 따라 달라진다. NovaSeq 6000의 v1.5 시약과 NovaSeq X는 모두 i5를 역상보 방향으로 읽는다([일루미나 i5 방향 안내](https://knowledge.illumina.com/software/general/software-general-reference_material-list/000001800)). 그런데 독립 실행형 BCL Convert를 쓸 때는 전자에 역상보 서열을, 후자에 정방향 서열을 넣는다. NovaSeq X의 RunInfo.xml에 역상보로 변환하라는 정보가 있어 프로그램이 변환을 맡기 때문이며 사람이 미리 변환해 두면 프로그램이 다시 정방향으로 바꾼다. BaseSpace에서는 사용하는 앱과 표본 명세서의 버전, 명세서에 지정한 서열 방향까지 확인한다. 장비는 주기별로 판정한 염기와 품질 점수를 BCL 파일에 저장한다. [BCL Convert](https://support-docs.illumina.com/SW/BCL_Convert/Content/SW/BCLConvert/SampleSheets_swBCL.htm)는 클러스터마다 두 인덱스를 명세서와 대조해 R1과 R2를 어느 표본의 FASTQ 파일에 쓸지 정한다. 여러 표본을 섞어 읽은 뒤 이렇게 표본별로 나누는 과정을 디멀티플렉싱(demultiplexing)이라고 하며 인덱스 16염기는 표본을 구별하는 데 썼으므로 R1이나 R2의 서열에 들어 있지 않다.

---

## 서로 다른 표본을 가리키는 두 인덱스

첫 사람에게 배정한 인덱스 쌍을 ‘가-하나’, 둘째 사람의 쌍을 ‘나-둘’이라고 해 보자. ‘가’와 ‘나’는 i7 서열을, ‘하나’와 ‘둘’은 i5 서열을 뜻한다. 그런데 한 클러스터에서 i7은 ‘가’, i5는 ‘둘’로 나왔다면 명세서에서 하나씩 찾을 때는 둘 다 존재하지만 ‘가-둘’이라는 조합은 어디에도 없다. 라이브러리를 섞은 뒤 분자에 다른 표본의 인덱스가 옮겨 붙는 현상을 인덱스 호핑(index hopping)이라고 한다. 이 경우 장비가 인덱스를 한 염기도 틀리지 않고 읽어도 표본을 잘못 배정할 수 있다. 반대로 ‘가-둘’이라는 기록 하나만으로 인덱스가 옮겨 붙었다고 단정할 수도 없으며 인덱스 자체를 잘못 읽어도 같은 조합이 나올 수 있다. 셋째 사람에게 ‘가-둘’을 배정해 두었다면 이 오류를 발견하기는 더 어렵다. 첫 사람의 분자에 둘째 사람의 i5가 옮겨 붙어도 명세서와 정확히 일치하므로 프로그램은 이 분자를 셋째 사람의 것으로 분류한다. 이처럼 i7과 i5를 여러 표본에 돌려 쓰되 조합만 다르게 하는 방식을 조합형 이중 인덱스라고 한다.

<iframe src="../assets/animations/ch01-index-swap.html" title="표본 명세서에 없는 인덱스 쌍" loading="lazy" style="display:block;width:100%;height:470px;margin:1.5em 0 1em;border:0">

![표본 명세서에 없는 인덱스 쌍](../assets/animations/ch01-index-swap.png)

</iframe>

바뀐 인덱스 쌍이 표본 명세서에 있으면 그 표본으로 잘못 분류할 수 있다. 목록에 없는 조합이라면 두 인덱스가 모두 일치해야 한다는 조건에서 어느 표본에도 배정하지 않는다.

[고유 이중 인덱스](https://knowledge.illumina.com/library-preparation/general/library-preparation-general-reference_material-list/000002344)(unique dual index, UDI)를 쓰면 함께 읽는 표본 중에서 i7이 같은 쌍도, i5가 같은 쌍도 없다. 한쪽만 바뀌면 명세서에 없는 조합이 되므로 그 read를 걸러 낼 수 있다. 여러 세포의 DNA 메틸화를 동시에 분석할 때 이런 오류를 줄이기 위해 고유 이중 인덱스 쌍 768개를 구성해 적용한 사례도 있다([Luo et al. 2018](https://doi.org/10.1038/s41467-018-06355-2)).

---

## 인서트 길이에 따른 두 read의 겹침

같은 DNA 조각의 양 끝에서 각각 염기 150개를 읽었다고 해 보자. 길이가 400 bp인 인서트에서 왼쪽 끝부터 150 bp, 오른쪽 끝부터 150 bp를 읽으면 가운데 100 bp는 어느 쪽에서도 읽지 못한다. 이때 두 서열을 그대로 이어 쓰면 실제로는 100 bp를 사이에 둔 두 염기가 이웃한 것처럼 보인다. 같은 조각의 양 끝을 짝지어 읽는 방법을 [페어드엔드 시퀀싱](https://emea.illumina.com/science/technology/next-generation-sequencing/plan-experiments/paired-end-vs-single-read.html)(paired-end sequencing)이라고 하며 먼저 읽은 쪽이 R1이고 반대쪽이 R2다. 두 read의 길이가 같아도 인서트가 짧으면 공백이 사라지고 오히려 일부를 2번 읽게 된다. 전기영동에서 385 bp로 보였던 분자가 좋은 예로 어댑터를 제외하면 인서트는 250 bp였다.

두 read를 대조할 때는 방향도 고려해야 한다. 페어드엔드 시퀀싱에서 R1을 다 읽고 나면 같은 클러스터에서 처음 주형에 상보적인 가닥을 새로 만든다([일루미나 단일 인덱스 시퀀싱 안내](https://support-docs.illumina.com/SHARE/IndexedSeq/Content/SHARE/IndexedSequencing/SingleIndexSeq.htm)). 원래 주형을 제거한 뒤 새 가닥에 R2 프라이머를 결합시키면 중합효소는 앞서와 마찬가지로 프라이머의 3′ 끝에 뉴클레오타이드를 붙인다. 그런데 두 주형의 방향이 반대이므로 R2는 인서트의 반대쪽 끝에서부터 읽게 된다. **그림1-3**의 왼쪽 끝을 1번으로 잡으면 R1은 150번에서 끝나고 R2의 첫 위치는 오른쪽 끝인 250번이다. 화살표를 따라 왼쪽으로 150개를 세면 101번에 닿으므로 101번부터 150번까지 모두 50개 위치가 두 화살표 아래에 놓인다.

![두 read가 겹치는 범위](../assets/figures/ch01_fig02_overlap.png)

**그림 1-3. 두 read가 겹치는 범위.** 250 bp 조각에서 R1과 R2가 각각 150 bp를 덮는다. 101번부터 150번까지의 50 bp는 2번 읽힌다.

<iframe src="../assets/animations/ch01-paired-ends.html" title="인서트 길이에 따라 달라지는 R1과 R2의 겹침" loading="lazy" style="display:block;width:100%;height:470px;margin:1.5em 0 1em;border:0">

![인서트 길이에 따라 달라지는 R1과 R2의 겹침](../assets/animations/ch01-paired-ends.png)

</iframe>

**그림1-3**의 두 화살표는 서로 마주 보지만 파일에는 R1과 R2 모두 새 가닥이 합성된 순서대로 5′에서 3′ 방향으로 적혀 있다. 둘을 비교하려면 R2를 역상보 서열로 바꿔야 한다. 예를 들어 R2의 AGTC를 오른쪽부터 읽으면 CTGA이고 각 염기를 상보적인 염기로 바꾸면 GACT가 되며 이 서열을 R1의 해당 부분과 대조한다. R1에서 A로 읽은 염기를 R2에서 T로 읽었다면 두 결과는 일치한다. A를 정확히 읽었는지 확인하는 용도에서는 반대편에서 읽은 T가 좋은 증거이지만 시료에 A를 지닌 분자가 몇 개 있었는지 센다면 같은 분자에 대해 2번 얻은 정보를 하나로 세어야 한다. 또한 이 계산에는 두 read가 모두 인서트 안에서 끝난다는 전제가 깔려 있다.

---

## 반대편 어댑터까지 읽은 서열

길이 250 bp인 인서트에서 R1과 R2가 가운데 50 bp만큼 겹칠 때 어댑터에서 온 서열은 한 염기도 포함되지 않는다. 왼쪽에서 150 bp 읽은 지점은 오른쪽 어댑터에서 아직 100 bp 떨어져 있고 오른쪽에서 읽을 때도 마찬가지다. 그러나 같은 라이브러리에도 이보다 짧은 분자들이 섞여 있다. 인서트 길이가 120 bp인 분자에서 150개를 읽으면 120번째까지는 시료의 DNA이고 다음 30개는 반대편 어댑터의 서열이다. 중합효소는 두 서열이 만나는 위치를 그대로 지나가며 이렇게 인서트를 지나 어댑터까지 읽는 현상을 리드스루(read-through)라고 한다([일루미나 짧은 인서트 안내](https://knowledge.illumina.com/library-preparation/general/library-preparation-general-reference_material-list/000003874)). 인서트 길이에 따라 겹치는 구간과 어댑터 판독 길이가 어떻게 달라지는지 **표1-2**에 정리했다.

**표 1-2. 양 끝에서 150 bp씩 읽을 때 두 read가 겹치는 길이와 어댑터의 길이.** R1과 R2 모두 인서트의 첫 염기부터 읽는다고 가정했다.

| 인서트 길이 | 양쪽에서 모두 읽힌 인서트 | 어느 쪽도 못 읽은 인서트 | 각 read 끝에서 읽힌 어댑터 |
|---|---|---|---|
| 400 bp | 0 bp | 100 bp | 0 bp |
| 250 bp | 50 bp | 0 bp | 0 bp |
| 120 bp | 120 bp | 0 bp | 30 bp |

<iframe src="../assets/animations/ch01-readthrough.html" title="인서트가 짧을 때 R1과 R2에서 읽히는 어댑터" loading="lazy" style="display:block;width:100%;height:470px;margin:1.5em 0 1em;border:0">

![인서트가 짧을 때 R1과 R2에서 읽히는 어댑터](../assets/animations/ch01-readthrough.png)

</iframe>

양 끝에서 150 bp씩 읽을 때 인서트가 250 bp라면 양쪽에서 읽은 50 bp가 겹친다. 인서트가 120 bp라면 R1과 R2의 마지막 30개 염기는 각각 반대쪽 어댑터에서 읽은 서열이다.

**표1-2**의 마지막 행에서 전체 판독 횟수 300에서 인서트 길이 120을 빼면 180이다. 180개를 모두 어댑터로 간주하고 버리면 인서트에서 읽은 염기까지 잃게 되는데 인서트를 한 번 더 읽은 120개와 두 어댑터에서 읽은 60개가 이 수에 함께 들어 있기 때문이다. 어댑터를 몇 염기나 읽었는지는 각 read의 길이 150과 인서트 길이를 비교해야 알 수 있다. 짧은 RNA를 읽을 때는 **표1-2**의 마지막 행과 같은 일이 흔하다. 22염기짜리 RNA에서 유래한 서열을 36염기까지 읽으면 끝의 14염기가 어댑터에서 오며 이 14염기 덕분에 원래 RNA가 어디서 끝났는지도 알 수 있다.

---

## Read 1과 Read 2에서 찾는 서로 다른 어댑터 서열

120 bp짜리 인서트를 지나 R1은 오른쪽 어댑터를, R2는 왼쪽 어댑터를 읽었다. 두 어댑터의 서열이 다르므로 파일에서 찾아낼 서열도 서로 다르지만 처음 몇 염기만 보면 둘은 구별되지 않는다. TruSeq 단일 인덱스 키트의 어댑터 검색용 서열을 FASTQ에 기록되는 5′에서 3′ 방향으로 나란히 적었다([TruSeq 단일 인덱스 설명서](https://support-docs.illumina.com/SHARE/AdapterSequences/Content/SingleIndexes.htm)).

```text
R1  AGATCGGAAGAGCACACGTCTGAACTCCAGTCA
R2  AGATCGGAAGAGCGTCGTGTAGGGAAAGAGTGT
```

13번째 C까지는 똑같고 14번째가 R1에서는 A, R2에서는 G다. 어댑터를 10염기만 읽었다면 양쪽에서 똑같이 `AGATCGGAAG`가 보인다. 이 짧은 서열이 일치한다고 해서 두 파일에 같은 검색 서열을 쓰면 어댑터를 길게 읽은 R2에서 오히려 어댑터를 놓칠 수 있다.

<iframe src="../assets/animations/ch01-adapter-prefix.html" title="14번째 염기로 구별하는 R1과 R2의 어댑터" loading="lazy" style="display:block;width:100%;height:470px;margin:1.5em 0 1em;border:0">

![14번째 염기로 구별하는 R1과 R2의 어댑터](../assets/animations/ch01-adapter-prefix.png)

</iframe>

TruSeq 단일 인덱스에서 R1과 R2의 어댑터를 찾을 때 쓰는 두 서열은 5′ 쪽의 첫 13개 염기가 같다. 둘을 구별하려면 14번째 염기까지 읽어야 한다.

위에 적은 검색 서열은 33염기이고 앞의 예에서 실제로 읽은 부분은 그중 30염기다. 이 두 수로는 전기영동에서 나타난 분자의 길이에서 얼마를 빼야 할지 알 수 없으며 거기에는 완성된 라이브러리에서 양쪽 어댑터가 차지하는 길이 전체가 필요하다. 앞에서 쓴 135 bp는 Nextera XT의 값이므로 여기 있는 TruSeq 검색 서열로 계산할 수도 없다. 시약으로 쓰는 올리고뉴클레오타이드의 전체 서열과 인덱스 번호는 이 검색 서열과 별도로 제시된다. 프로그램에서 Adapter Read 1과 Adapter Read 2에 입력할 것은 앞서 대조한 검색 서열이고 Index 1과 Index 2에는 각 표본에 배정한 인덱스 서열을 입력한다.

---

## FASTQ의 4줄과 염기 품질 점수

R1과 R2의 방향을 맞춰 겹친 부분을 비교했더니 같은 염기를 한쪽에서는 A, 다른 쪽에서는 G로 읽었다고 해 보자. 어느 쪽을 더 믿을 만한지 판단하는 데 쓸 수 있는 정보가 FASTQ 파일에 들어 있다. 아래는 예를 들기 위해 길이를 4염기로 줄인 read 하나의 기록이다.

```text
@fragment_01/1
ACGT
+
I?5I
```

FASTQ 파일에는 read마다 4줄씩 기록한다. 첫째 줄은 이름, 둘째 줄은 장비가 판정한 염기서열이며 더하기 기호가 있는 셋째 줄을 지나면 넷째 줄에 각 염기의 품질 점수가 나온다. 염기마다 점수가 하나씩이므로 둘째 줄과 넷째 줄의 문자 수는 언제나 같다. 넷째 줄의 물음표는 C 바로 밑에 있어 C인지 확신할 수 없다는 뜻처럼 보이지만 이웃한 G 밑의 숫자 5와 비교하면 물음표 쪽의 점수가 오히려 높다. 넷째 줄의 기호는 숫자까지도 모두 문자 코드로 읽어야 한다. Phred+33 표기에서는 문자에 매겨진 ASCII 코드에서 33을 뺀 값이 품질 점수 Q다([일루미나 품질 점수 안내](https://help.basespace.illumina.com/files-used-by-basespace/quality-scores)). 물음표의 코드는 63이니 C의 점수는 30이고 숫자 5의 코드는 53이어서 G는 20점이며 맨 앞과 맨 끝에 있는 I의 코드는 73이므로 4글자를 풀어 쓰면 차례로 40, 30, 20, 40이 된다. 점수가 10점 차이나는 Q20과 Q30은 예상 오류 빈도에서 10배 차이가 난다. 20점인 판정을 1,000개 모았다면 그 가운데 평균 10개쯤, 30점인 판정을 같은 수만큼 모았다면 1개쯤 틀렸으리라고 추정한다(점수가 실제 오류 빈도를 잘 반영할 때 그렇다).

<iframe src="../assets/animations/ch01-fastq-column.html" title="FASTQ에서 염기와 품질 문자를 짝짓는 법" loading="lazy" style="display:block;width:100%;height:470px;margin:1.5em 0 1em;border:0">

![FASTQ에서 염기와 품질 문자를 짝짓는 법](../assets/animations/ch01-fastq-column.png)

</iframe>

Phred+33에서 물음표는 Q30이고 문자 5는 Q20이다. Q20의 예상 오류 확률은 Q30의 10배다.

이 관계를 식으로 쓰면 Q = −10 log₁₀(p)이며 여기서 p는 염기 판정이 틀렸을 확률의 추정값이다. Q20에서 1%이던 값이 Q30에서는 0.1%, Q40에서는 0.01%가 된다. 4염기 중 점수가 가장 낮은 G도 20점이므로 점수가 실제 오류 빈도를 잘 반영한다면 이 정도 점수를 받은 염기 100개 중 평균 99개는 옳게 읽었으리라고 기대할 수 있다.

---

## 뒤쪽 주기에서 품질 점수가 낮아지는 이유

앞의 예에서 4번째 염기의 점수는 3번째보다 높았지만 수백만 개의 read를 모아 첫 주기와 마지막 주기의 품질 점수를 비교하면 뒤로 갈수록 낮은 점수가 많아지는 경향이 있다. 합성 주기가 거듭되는 동안 한 클러스터 안에서 가닥마다 합성한 길이가 조금씩 달라지기 때문이다. A, C, T, G를 차례로 합성하는 클러스터에서 가닥 3개를 골라 비교해 보자. 첫째 가닥은 첫 주기에 A를 붙이지 못했고 둘째 가닥은 A를 붙였으며 셋째 가닥은 A와 C를 연달아 붙였다고 가정해 보자. 둘째 주기에는 3가닥이 모두 염기를 하나씩 붙였는데도 첫째에는 A, 둘째에는 C, 셋째에는 T가 붙는다. 뒤처진 가닥은 3번째 사진에서도 사라지지 않고 이번에는 C의 빛을 T의 빛에 보탠다. 이렇게 합성 순서에서 뒤로 밀리는 현상을 phasing, 셋째 가닥처럼 한발 앞서는 현상을 pre-phasing이라고 한다. 4종류의 염기가 따로 빛나는 4채널 방식이라면 3번째 사진 한 장에 C, T, G의 빛이 모두 들어온다. 같은 3가닥을 NovaSeq 6000에서 관측하면 C가 들어간 가닥은 적색, T가 들어간 가닥은 녹색 채널에 빛을 보태고 G까지 가 버린 셋째 가닥은 두 채널 모두에서 어둡다. 원래라면 T의 녹색을 더해야 할 가닥 하나가 그만큼의 밝기에 기여하지 못한 셈이다.

<iframe src="../assets/animations/ch01-phase-drift.html" title="한 클러스터 안에서 가닥마다 합성 속도가 다르면" loading="lazy" style="display:block;width:100%;height:470px;margin:1.5em 0 1em;border:0">

![한 클러스터 안에서 가닥마다 합성 속도가 다르면](../assets/animations/ch01-phase-drift.png)

</iframe>

가운데 가닥에 T가 붙는 동안 한 주기 늦은 가닥에는 C가, 한 주기 앞선 가닥에는 G가 붙는다. 3가닥만 그린 이 예에서 장비는 3개 신호를 한꺼번에 받는다.

주기마다 합성 속도가 달라지는 가닥은 일부에 불과해도 여러 주기를 거치면 한꺼번에 같은 염기를 붙이는 가닥의 비율이 줄어든다. [일루미나의 실시간 분석 프로그램](https://support-docs.illumina.com/IN/NovaSeq6000Dx_HTML/Content/IN/NovaSeqDx/RTAWorkflow_RTA3.htm)은 앞뒤 주기의 신호가 얼마나 섞였는지 추정해 보정한 뒤 염기를 판정한다. 그래도 형광 세기를 그린 그래프에서 서로 다른 염기에 해당하는 점들이 넓게 겹치면 후반부의 품질 점수가 낮아질 수 있다. 같은 장비에서도 클러스터의 밀도에 따라 R1과 R2가 받는 영향이 다르고 처음 몇 주기에는 염기 다양성이 낮아서 점수가 낮을 수도 있다([일루미나 과밀 클러스터 안내서](https://support.illumina.com/content/dam/illumina-marketing/documents/products/other/miseq-overclustering-primer-770-2014-038.pdf#page=4), 4쪽). 따라서 어느 부분을 잘라 낼지는 실제로 얻은 파일에서 주기별 점수 분포를 보고 판단해야 한다.

---

## FASTQ의 품질 점수와 서열을 자를 위치

FastQC의 위치별 품질 그래프에서 가로축의 120 부근에 있는 상자 하나는 많은 read에서 그 부근의 염기에 매긴 점수의 분포를 나타내며 상자 안의 붉은 선이 중앙값이다([FastQC 위치별 품질 안내](https://www.bioinformatics.babraham.ac.uk/projects/fastqc/Help/3%20Analysis%20Modules/2%20Per%20Base%20Sequence%20Quality.html)). R1과 R2의 그래프를 나란히 놓았더니 R2에서만 상자 아래쪽이 길게 처져 있다고 해 보자. R2 중에서도 이 부분을 정확히 읽은 경우가 많을 텐데 모든 read를 120에서 자르면 점수가 높은 read에서도 30염기씩 잃게 된다. 이를 피하려면 read마다 어디서 자를지 따로 계산해야 한다. 어느 read의 마지막 8염기에 매긴 점수가 아래와 같다고 가정해 보자.

```text
위치    1    2    3    4    5    6    7    8
Q      31   30    9   34   30   16   12    6
Q−20   11   10  −11   14   10   −4   −8  −14
```

Cutadapt의 품질 다듬기 방식으로 기준 점수를 20으로 정하고 각 점수에서 20을 뺐다([Cutadapt 설명서](https://cutadapt.readthedocs.io/en/v3.5/algorithms.html)). 계산 결과의 맨 아랫줄을 오른쪽부터 차례로 더하면 마지막 1염기에서 −14, 2염기에서 −22, 3염기에서 −26이고 5번째 염기인 Q30까지 더하면 합이 −16으로 오히려 커진다. 합이 가장 작아지는 곳에서부터 끝까지를 잘라 내는 방법에서는 3번째 염기의 Q9까지 거슬러 가도 그 뒤에 Q34와 Q30이 있어서 합은 −13에 그치고 가장 작은 값은 6번째부터 더한 −26이다. 이 방식으로 품질에 따라 서열을 다듬으면(quality trimming) 마지막 3염기만 잘리며 Q9에서 바로 잘랐다면 그 뒤의 Q34와 Q30까지 잃었을 것이다.

<iframe src="../assets/animations/ch01-tail-sum.html" title="Read의 끝에서부터 품질 점수를 더하는 이유" loading="lazy" style="display:block;width:100%;height:470px;margin:1.5em 0 1em;border:0">

![Read의 끝에서부터 품질 점수를 더하는 이유](../assets/animations/ch01-tail-sum.png)

</iframe>

6번째 염기부터 끝까지 더한 값이 가장 작다. 그래서 마지막 3염기만 잘라 낸다. 중간의 Q9에 해당하는 염기는 잘라 내지 않는다.

그런데 120 bp짜리 인서트 다음에 읽은 어댑터 30염기가 모두 Q30이면 이 계산으로는 한 염기도 잘리지 않는다. 장비는 시료의 DNA만큼이나 어댑터 자체를 정확히 읽을 수 있기 때문이다([DRAGEN Read Trimming 안내](https://support-docs.illumina.com/SW/dragen_v42/Content/SW/DRAGEN/ReadTrimming.htm)). 어댑터의 유무를 확인하는 데는 FastQC의 어댑터 분포 그래프가 유용하다([FastQC 어댑터 분석 안내](https://www.bioinformatics.babraham.ac.uk/projects/fastqc/Help/3%20Analysis%20Modules/10%20Adapter%20Content.html)). 이 그래프에서는 어댑터를 처음 검출한 위치부터 그 뒤의 모든 위치에 해당 read를 포함해 세므로 120에서 읽은 높이는 120번째 염기까지 어댑터가 한 번이라도 나타난 read의 누적 비율이다. 분석할 파일을 받으면 BCL을 변환할 때 어댑터를 잘라 냈는지, 길이를 유지한 채 N으로 가렸는지부터 확인하고 서열을 다듬기 전후에는 R1과 R2의 길이 분포와 온전한 쌍의 수도 비교한다([BCL Convert 분석 동작 안내](https://support-docs.illumina.com/SW/BCL_Convert/Content/SW/BCLConvert/AnalysisBehavior_swBCL.htm)). 짧은 read를 제외했더니 평균 품질 점수가 올랐다고 해 보자. 연구 대상이 22염기짜리 RNA였다면 그 과정에서 정작 분석하려던 RNA를 통째로 제외했을 수도 있다.

---

## 인서트 길이와 기종별 오류율 비교

인서트 길이가 120 bp라면 양쪽에서 읽은 120개 염기 전부를 대조할 수 있다. 방향을 맞춘 두 서열이 서로 다르면 적어도 한쪽은 잘못 읽었으므로 이런 불일치가 얼마나 자주 나타나는지 세면 기종별로 오류율을 비교할 수 있을 듯하다. 그런데 인서트가 250 bp이면 150개 중 마지막 50개 염기만 비교에 들어가는 반면 길이가 120 bp라면 처음부터 비교할 수 있다. 판독 후반에 오류가 더 잦은 장비에서는 같은 기계로 2번 측정해도 긴 인서트가 많은 시료의 오류율이 더 높게 나올 수 있다.

<iframe src="../assets/animations/ch01-overlap-bias.html" title="인서트 길이에 따라 달라지는 오류율 비교 구간" loading="lazy" style="display:block;width:100%;height:470px;margin:1.5em 0 1em;border:0">

![인서트 길이에 따라 달라지는 오류율 비교 구간](../assets/animations/ch01-overlap-bias.png)

</iframe>

250 bp 조각에서는 R1의 101번째 염기부터, 120 bp 조각에서는 첫 염기부터 R2와 대조할 수 있다. 두 경우에 비교하는 합성 주기가 서로 다르다.

이 편향을 피하기 위해 대장균 자료를 모아 읽은 길이를 10개 구간으로 나누어 비교한 분석이 있다([Stoler & Nekrutenko 2021](https://doi.org/10.1093/nargab/lqab019)). 한 불일치가 두 read에서 서로 다른 구간에 놓이면 3′ 끝에 더 가까운 쪽의 구간에 넣었다. 가령 한쪽에서는 앞에서 2번째 구간에, 맞은편에서는 10번째 구간에 놓인 불일치는 10번째에 들어간다. 이 규칙에 따라 길이의 50~60%에 해당하는 구간으로 비교 범위를 좁히고 그 구간에서 R1과 R2가 충분히 겹치는 자료를 골라 두 서열의 불일치로 오류율을 추정했다(원논문 그림 2). HiSeq 2500 자료 141개의 오류율 중앙값은 0.112%, NovaSeq 6000 자료 239개는 0.109%, HiSeq X Ten 자료 163개는 0.087%였으며 2채널 장비가 두 4채널 장비 사이에 놓였다(원논문 표 1). 이 수치는 비교 대상에서 제외한 마지막 몇 주기의 품질에 대해서는 알려 주지 않고 두 read에서 똑같이 나타난 오류도 놓친다. 예를 들어 클러스터를 만들기 전 DNA를 복제하는 과정에서 염기 하나가 바뀌면 두 방향에서 읽은 결과가 똑같이 틀릴 수 있다. 일치하는 두 판정을 합친 뒤 실제 오류율을 따로 측정한 사례에서도 이런 오류를 서로 독립인 두 사건으로 보아 두 확률을 곱하면 그 판정에 지나치게 높은 점수를 줄 수 있음이 확인되었다([Gaspar 2018](https://doi.org/10.1186/s12859-018-2579-2), 그림 3과 6).

기종이 같아도 기기마다 차이가 난다. 같은 DNA 라이브러리를 두 기관이 각자의 NovaSeq로 읽었을 때 한 기기에서 R1과 R2가 겹치는 구간에 불일치가 훨씬 자주 나타나 추정한 장비 오류율이 두 기기 사이에 10배나 차이 난 사례가 보고되었다([Davis et al. 2021](https://doi.org/10.1186/s13059-020-02254-2), 그림 3a). 두 기관에 보내기 전에 이미 일어난 복제 오류는 양쪽 read에서 똑같이 보일 수 있으므로 이 비교에서 빠지며 시료를 준비할 때부터 생긴 오류까지 다 합치면 두 기관의 오류율이 얼마나 다를지는 이 수치만으로 알 수 없다. 또 전체 오류율이 비슷한 두 기종이라도 어떤 염기를 잘못 읽는지는 다를 수 있다. 특히 T를 G로 읽는 오류가 한 기종에 집중된다면 바로 그 치환을 찾는 연구자에게는 전체 평균보다 이 차이가 더 큰 문제가 된다.

---

## 두 기종에서 서로 다르게 읽은 19번 염색체의 T

NovaSeq 6000은 두 채널 중 녹색 채널에서만 형광이 보이면 T로 판정한다. 이 신호가 약해져 두 채널이 모두 어두워지면 G를 합성했을 때와 구별하기 어려워진다. 극단적인 예로 인서트가 아주 짧아 반대편 어댑터의 끝까지 읽어 버린 경우가 있다. 주형의 끝을 지난 뒤 일부 2채널 장비는 G를, MiSeq와 HiSeq 2500은 A를 지나치게 많이 기록할 수 있다([일루미나 짧은 인서트 안내](https://knowledge.illumina.com/library-preparation/general/library-preparation-general-reference_material-list/000003874)). 신호가 여러 주기 동안 약하면 read 끝에 G가 길게 이어지기도 하며 이런 서열을 poly-G라고 한다. 길게 이어진 G는 read 하나에서도 알아볼 수 있지만 각 read에서는 G가 한 번씩만 나타나더라도 여러 read에서 염색체의 같은 위치에 반복해 나타나는 경우도 문제가 된다.

사람 대뇌 겉질에서 얻은 뉴런 4개를 각각 시퀀싱한 뒤 합친 자료 UMB1465-BA9에서 같은 라이브러리를 나누어 두 기종으로 읽은 비교 결과가 보고되었다([Fu et al. 2026](https://doi.org/10.1186/s13059-026-04081-3), 그림 2a). 19번 염색체에서 참조 염기가 T인 한 곳을 골라 두 기종의 결과를 대조한 결과 NovaSeq 6000으로 읽은 서열 중 6개에서 이 염기가 G였으나 HiSeq로 읽은 서열에서는 같은 위치에 G가 한 번도 나오지 않았다(논문 그림과 본문에 적힌 세부 모델명이 달라 여기서는 HiSeq로만 표기하며 이때 HiSeq의 0은 G로 읽은 횟수이고 T로 읽은 횟수는 포함되지 않는다). 연구진은 이 6번의 관측을 근거로 체세포 변이가 있다고 판정하지 않았고 이 표본은 두 기종의 판독 결과를 비교하는 데만 썼다. 19번 염색체에서 본 차이가 다른 곳에서도 나타나는지 알아보기 위해 먼저 한 기종에서만 참조 서열과 다른 염기가 나온 위치를 모으고 그중 참조와 다른 염기를 정확히 3번 읽은 위치를 골랐다. T가 G로 바뀌면 상보 가닥에서는 A가 C로 바뀌므로 T→G와 A→C는 한 종류로 셌다. 이렇게 고른 위치 중 T→G와 A→C를 합친 비율은 NovaSeq에서 57%, HiSeq에서 23%였다(원논문 그림 2c). 예를 들어 57%를 구할 때 분모에 들어가는 것은 NovaSeq에서만 불일치가 3번씩 관측된 위치의 수이므로 이 비율로는 NovaSeq에서 읽은 전체 염기 중 얼마나 많은 염기를 잘못 읽었는지 알 수 없다.

<iframe src="../assets/animations/ch01-six-g.html" title="한 위치의 G 개수와 여러 위치에서의 치환 비율" loading="lazy" style="display:block;width:100%;height:470px;margin:1.5em 0 1em;border:0">

![한 위치의 G 개수와 여러 위치에서의 치환 비율](../assets/animations/ch01-six-g.png)

</iframe>

왼쪽의 6은 한 위치에서 G를 읽은 read 수다. 오른쪽의 57%와 23%는 대체 염기를 3번씩 관측한 여러 위치에서 T→G와 A→C를 합쳐 구한 비율이다.

일부 세포에서만 생긴 변이는 같은 위치를 수백 번 읽어도 몇 번밖에 검출되지 않을 수 있으므로 이처럼 적은 횟수의 불일치가 어느 기종에서 얼마나 자주 생기는지 알아야 한다. 참조와 다른 염기를 2~10번 읽은 위치를 횟수별로 나누어 비교했을 때 전장 유전체 자료 14쌍 중 11쌍에서 적어도 한 번은 NovaSeq의 T→G 비율이 유의하게 높았다(이 비교에는 같은 라이브러리를 나누어 읽은 경우와 같은 사람의 DNA로 라이브러리를 따로 만든 경우가 함께 들어 있다). 기종에 따라 시약과 영상 처리 방식도 달라지므로 앞서 G로 읽은 6차례 모두 녹색 신호가 약해졌는지는 이 연구로 알 수 없다. 또 read 끝의 연속된 G를 잘라 냈더라도 서로 다른 read에서 같은 위치에 나타나는 G는 따로 살펴야 한다. 한 위치에서 G가 6번 읽혔다면 그 위치를 전체적으로 몇 번 읽었고 그때 읽은 독립된 DNA 분자가 몇 개인지 함께 따져야 한다.

---

## 읽은 염기의 총수와 유전체의 시퀀싱 깊이

인서트 길이가 250 bp인 분자를 양쪽에서 150 bp씩 읽으면 양쪽 끝 부근의 염기는 한 번씩, 가운데 50개 염기는 2번씩 읽힌다. 분자 하나만으로도 위치에 따라 읽은 횟수가 다르다. 사람의 유전체에서 얻은 read를 참조 유전체에 정렬하면 서로 다른 DNA 조각에서 읽은 서열도 곳곳에서 겹친다. 특정 위치의 염기를 읽은 횟수를 그 위치의 시퀀싱 깊이(sequencing depth)라고 하며 여러 read가 겹치는 곳에서는 깊이가 크고 한 번도 읽지 못한 곳에서는 0이다. 정렬하기 전에도 평균 깊이는 어림할 수 있다. 한 벌의 유전체 길이가 30억 bp이고 양 끝에서 150 bp씩 읽은 read가 3억 쌍이라면 한 쌍당 300개씩 모두 900억 개의 염기를 읽은 셈이며 900억을 30억으로 나누면 유전체의 염기 하나당 평균 30번씩 읽히므로 이를 평균 깊이 30배, 곧 30×라고 쓴다. 정렬해 보니 참조 유전체의 어디에서 왔는지 알 수 없는 read도 있으며 이를 제외하고 계산하면 평균 깊이는 그만큼 낮아진다. 설령 평균이 30×이더라도 정작 변이가 의심되는 위치를 읽은 횟수는 8번에 그칠 수 있다. 특정 위치를 8번 읽었더라도 가운데 50개 염기가 겹친 조각에서처럼 두 read가 한 분자의 양 끝에서 왔다면 나머지 6개가 모두 서로 다른 분자에서 왔더라도 분자 수는 많아야 7개다.

<iframe src="../assets/animations/ch01-count-once.html" title="Read 8개는 몇 개의 DNA 조각에서 왔을까" loading="lazy" style="display:block;width:100%;height:470px;margin:1.5em 0 1em;border:0">

![Read 8개는 몇 개의 DNA 조각에서 왔을까](../assets/animations/ch01-count-once.png)

</iframe>

다른 6개 read가 모두 서로 다른 조각에서 나왔다고 해도 이 위치에서 읽은 DNA 조각은 7개다.

---

## 염기 조성에 따라 달라지는 깊이

평균 깊이가 30×인 유전체에서 유독 한 구간만 8×로 읽혔다고 해 보자. 실제로 이 구간에 결실이 있다면 그만큼 적은 수의 DNA 조각이 이곳에 정렬되겠지만 시퀀싱 과정에서 이 구간의 DNA를 다른 구간만큼 잘 읽지 못했을 수도 있다. 두 가능성을 구별하는 데 다른 염색체의 서열이 도움이 된다. 깊이가 8×였던 구간에는 G와 C가 유난히 많았는데 전체 염기 중 G와 C가 차지하는 비율을 GC 함량이라고 한다. 다른 염색체에서 GC 함량이 비슷한 구간을 골랐더니 그곳도 대부분 8×였고 반면에 GC 함량이 중간 정도인 구간에서는 깊이가 32×였다고 가정해 보자. 처음 의심한 결실 하나로는 다른 염색체에서 관찰한 차이를 설명하기 어렵다.

<iframe src="../assets/animations/ch01-gc-depth.html" title="다른 염색체의 GC 함량과 깊이도 살펴보는 이유" loading="lazy" style="display:block;width:100%;height:470px;margin:1.5em 0 1em;border:0">

![다른 염색체의 GC 함량과 깊이도 살펴보는 이유](../assets/animations/ch01-gc-depth.png)

</iframe>

비슷한 조성의 다른 구간까지 8배라면 이 구간의 깊이만으로 결실을 확정하기 어렵다.

GC 함량이 다른 조각들을 라이브러리를 만드는 단계마다 세어 본 연구에서 차이를 크게 벌린 과정의 하나는 중합효소 연쇄반응(PCR)으로 DNA를 증폭하는 일이었다([Aird et al. 2011](https://doi.org/10.1186/gb-2011-12-2-r18)). 처음에 같은 수로 들어온 조각들이라도 한쪽이 덜 복제되면 플로셀에 이르렀을 때 그쪽에서 온 클러스터의 수가 적어진다. 드물게 형성된 클러스터에서 형광이 선명하게 찍히면 개별 염기의 품질 점수는 높을 수 있지만 그 구간에서 읽은 분자의 수는 여전히 적다. 그래서 염기 하나하나의 품질 점수가 높아도 그 구간을 읽은 깊이는 얕을 수 있다. 처음의 8×만으로는 결실을 단정하기 어렵고 결실이 의심되는 구간의 왼쪽과 오른쪽을 한 DNA 조각의 양 끝에서 읽었다면 두 끝이 참조 유전체 위에서 얼마나 멀리 떨어져 있는지도 함께 살펴야 한다.

---

## 연구 사례: 두 결실 사이의 369 bp inversion

사람 DNA 표본 NA18507의 같은 구간에서 길이가 다른 DNA 조각을 읽어 두 가지 해석을 대조한 사례가 있다([Bentley et al. 2008](https://doi.org/10.1038/nature07517)). 가역적 종결자를 이용한 이 실험에서는 긴 조각의 양 끝을 연결해 고리로 만든 뒤 맞붙인 부위의 서열을 읽었다(원논문 그림 1d). 두 read를 참조 유전체에 정렬하면 화살표가 원래 DNA 조각의 양 끝에서 바깥쪽을 향하므로 짧은 조각을 그대로 읽을 때 서로 마주 보던 화살표가 이 실험에서는 서로 반대쪽을 향해야 정상이다. 긴 조각의 양 끝은 참조 유전체에서 예상보다 멀리 떨어져 있었고 두 끝 사이의 거리로 추정하면 표본의 DNA가 참조보다 약 1.3 kb 짧아 긴 구간 하나가 통째로 빠진 것처럼 보였다(원논문 그림 4b).

그런데 같은 구간의 짧은 DNA 조각 중에는 두 read의 화살표가 서로 마주 보지 않는 쌍이 있었으며 이는 두 끝 사이에서 DNA의 일부가 참조 서열과 반대 방향으로 이어졌을 때 나타나는 양상이다(원논문 그림 4c). 이런 변이를 inversion이라고 한다. 이 구간의 서열을 다시 조립하자 왼쪽에서 1,206 bp가 빠지고 그 옆의 369 bp는 참조와 반대 방향으로 이어졌으며 오른쪽에서는 다시 164 bp가 빠진 구조가 드러났다. 양쪽에서 빠진 길이를 더하면 1,370 bp이며 가운데 369 bp는 방향만 달라졌을 뿐 표본에도 있으므로 결실 길이에 더하지 않는다. 긴 조각으로 추정한 1.3 kb는 실제로 빠진 1,370 bp와 꽤 가깝지만 양 끝이 두 결실 바깥에 있었으므로 그 사이에 어떤 서열이 어떤 방향으로 연결되었는지는 알 수 없었다. 두 결실 사이의 inversion을 알아낸 데에는 한쪽 끝이 inversion 구간 안에, 다른 쪽 끝이 바깥에 놓인 짧은 조각이 유용했다.
