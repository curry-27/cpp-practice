// C 进阶扩容题库（65 道：指针与函数指针 20 题 + 数组与结构体 20 题 + 排序与多文件预处理 25 题）
window.CPP_QUESTIONS_EXTRA_C = [
  // ==================== 指针与函数指针扩容 (20 题) ====================
  {
    id: 'ptr_11', cat: 'pointer', type: 'output', diff: '基础',
    sub: '*++p 前置自增先移指针再取值', filename: 'pre_inc_ptr.c',
    prompt: '注意这次是前置自增 *++p！运行后输出什么？',
    code: `#include <stdio.h>
int main() {
    int a[] = {5, 15, 25, 35};
    int *p = a;
    int x = *++p;
    int y = ++(*p);
    printf("%d %d %d", x, y, a[1]);
    return 0;
}`,
    options: ['15 16 16', '5 16 16', '15 15 16', '15 25 25'],
    answer: 0, answerText: '15 16 16',
    hint: '*++p 先把 p 移到 a[1] 再取值；++(*p) 先把 a[1] 加 1 再返回新值。',
    steps: [
      '<code>*++p</code> 先让 <code>p</code> 从 <code>a[0]</code> 移到 <code>a[1]</code>，再解引用拿到 <code>15</code> 赋给 <code>x</code>。',
      '<code>++(*p)</code> 把 <code>a[1]</code> 从 15 加到 <code>16</code>，并把新值 <code>16</code> 赋给 <code>y</code>。',
      '输出 <code>15 16 16</code>。'
    ],
    pitfall: '前缀 ++ 返回自增后的新值，后缀 ++ 返回自增前的旧值；加了括号只改值不移指针。'
  },
  {
    id: 'ptr_12', cat: 'pointer', type: 'output', diff: '基础',
    sub: '指向同一变量的多个指针联动修改', filename: 'alias_ptr.c',
    prompt: '两个指针指向同一个整型变量，运行后输出什么？',
    code: `#include <stdio.h>
int main() {
    int n = 10;
    int *p1 = &n, *p2 = &n;
    *p1 += 6;
    *p2 *= 2;
    printf("%d %d", n, *p1);
    return 0;
}`,
    options: ['32 32', '16 16', '20 16', '32 16'],
    answer: 0, answerText: '32 32',
    hint: 'p1 和 p2 存着同一个地址 &n，通过谁修改都是改变量 n。',
    steps: [
      '<code>*p1 += 6</code> 把 <code>n</code> 变成 <code>16</code>。',
      '<code>*p2 *= 2</code> 把同一个 <code>n</code> 乘 2 变成 <code>32</code>，<code>*p1</code> 读到的也是 <code>32</code>。'
    ],
    pitfall: '多个指针指向同一内存称为指针别名（aliasing），改一处全部同步变化。'
  },
  {
    id: 'ptr_13', cat: 'pointer', type: 'output', diff: '基础',
    sub: '函数值传指针不能改变外部指针指向', filename: 'ptr_by_val.c',
    prompt: '仔细看 change 函数的形参是一级指针 int *p！最终输出什么？',
    code: `#include <stdio.h>
void change(int *p, int *q) {
    p = q;
}
int main() {
    int a = 10, b = 20;
    int *ptr = &a;
    change(ptr, &b);
    printf("%d", *ptr);
    return 0;
}`,
    options: ['10', '20', '编译报错', '随机值'],
    answer: 0, answerText: '10',
    hint: '传给 change 的只是地址值的副本，函数里写 p = q 只改了局部形参 p。',
    steps: [
      '进入 <code>change</code> 时，形参 <code>p</code> 拿到一份 <code>&a</code> 的拷贝。',
      '<code>p = q</code> 只改变了形参 <code>p</code> 自己，外部 <code>ptr</code> 依然指向 <code>a</code>，输出 <code>10</code>。'
    ],
    pitfall: '要改“指针指向的内容”传一级指针 int*；要改“指针本身指哪儿”传二级指针 int** 或 C++ 指针引用 int*&。'
  },
  {
    id: 'ptr_14', cat: 'pointer', type: 'output', diff: '基础',
    sub: '字符串指针数组遍历', filename: 'str_ptr_arr.c',
    prompt: '下面 char* 数组存放了 3 个单词，输出结果是？',
    code: `#include <stdio.h>
int main() {
    const char *words[] = {"Cat", "Dog", "Bird"};
    printf("%s %c", words[2], *(words[1] + 2));
    return 0;
}`,
    options: ['Bird g', 'Bird o', 'Dog d', 'Bird D'],
    answer: 0, answerText: 'Bird g',
    hint: 'words[1] 指向 "Dog" 首字符 \'D\'，向后偏移 2 格是 \'g\'。',
    steps: [
      '<code>words[2]</code> 是字符串 <code>"Bird"</code>。',
      '<code>words[1]</code> 指向 <code>\'D\'</code>，<code>words[1] + 2</code> 指向 <code>\'g\'</code>，输出 <code>Bird g</code>。'
    ],
    pitfall: 'char *words[] 里存的是 3 个指针地址，不是连续拷贝出来的二维字符矩阵。'
  },
  {
    id: 'ptr_15', cat: 'pointer', type: 'output', diff: '提高',
    sub: '指针版手写 strlen 统计字符数', filename: 'my_strlen.c',
    prompt: '下面函数用尾指针减头指针算长度，返回值是多少？',
    code: `#include <stdio.h>
int mylen(const char *s) {
    const char *p = s;
    while (*p != '\\0') p++;
    return (int)(p - s);
}
int main() {
    printf("%d", mylen("C++2026"));
    return 0;
}`,
    options: ['7', '8', '6', '0'],
    answer: 0, answerText: '7',
    hint: '循环结束时 p 停在 \'\\0\' 上，p - s 正好等于 \'\\0\' 前面的有效字符个数。',
    steps: [
      '字符串 <code>"C++2026"</code> 共有 7 个可见字符，索引 0~6，索引 7 是 <code>\'\\0\'</code>。',
      '<code>p</code> 停在 <code>s + 7</code> 处，<code>p - s = 7</code>。'
    ],
    pitfall: '注意如果写成 while (*p++) 结束后 p 会停在 \\0 后面一格，届时长度要减 1（p - s - 1）。'
  },
  {
    id: 'ptr_16', cat: 'pointer', type: 'output', diff: '提高',
    sub: 'while(*p++) 多走一格陷阱', filename: 'post_inc_null.c',
    prompt: '这题把自增放进了 while 条件里！仔细数 p 最后停在哪里，输出是多少？',
    code: `#include <stdio.h>
int main() {
    const char *s = "ABC";
    const char *p = s;
    while (*p++) {}
    printf("%td", p - s);
    return 0;
}`,
    options: ['4', '3', '2', '5'],
    answer: 0, answerText: '4',
    hint: '遇到 \'\\0\' 判断为假时，后缀 ++ 依然会执行一次，把 p 推过 \'\\0\'！',
    trace: [
      { step: '读 A, B, C', state: '均非 0，p 依次挪到 B、C、\\0' },
      { step: '读 \\0', state: '表达式值为 0 退出循环，但后缀 ++ 仍把 p 挪到 s + 4！' }
    ],
    steps: [
      '前三次循环分别检查 <code>A, B, C</code>，第四次检查到 <code>\'\\0\'</code> 时条件为假退出，但后缀 <code>p++</code> 依然生效。',
      '最终 <code>p</code> 指向 <code>s + 4</code>，<code>p - s = 4</code>。'
    ],
    pitfall: 'PTA 期末选择题极爱考 while(*p++) 多走一格这个细节！'
  },
  {
    id: 'ptr_17', cat: 'pointer', type: 'output', diff: '提高',
    sub: '&a + 1 与 a + 1 步长差异', filename: 'addr_array.c',
    prompt: '重点区分 a 和 &a 的类型！下面代码输出什么？',
    code: `#include <stdio.h>
int main() {
    int a[4] = {10, 20, 30, 40};
    int *p = (int *)(&a + 1);
    printf("%d %d", *(a + 1), *(p - 1));
    return 0;
}`,
    options: ['20 40', '20 10', '20 30', '10 40'],
    answer: 0, answerText: '20 40',
    hint: '&a 的类型是“指向整个 int[4] 数组的指针”，所以 &a + 1 直接跨过整个数组来到末尾后面一格！',
    steps: [
      '<code>a + 1</code> 步长是 1 个 <code>int</code>，指向 <code>a[1] = 20</code>。',
      '<code>&a + 1</code> 步长是整个数组（4 个 <code>int</code>），指向 <code>a[4]</code>（末尾哨兵位置）；强转成 <code>int*</code> 后 <code>p - 1</code> 回退 1 个 <code>int</code>，正好指向 <code>a[3] = 40</code>。'
    ],
    pitfall: '口诀：a 是首元素地址，&a 是整个数组地址；数值一样，但 +1 跨度差了一个数组长度！'
  },
  {
    id: 'ptr_18', cat: 'pointer', type: 'output', diff: '基础',
    sub: '函数指针作为参数实现通用计算', filename: 'callback_apply.c',
    prompt: '通过函数指针把变换函数传给 apply，输出什么？',
    code: `#include <stdio.h>
int dbl(int x) { return x * 2; }
int applyTwice(int x, int (*fn)(int)) {
    return fn(fn(x));
}
int main() {
    printf("%d", applyTwice(3, dbl));
    return 0;
}`,
    options: ['12', '6', '9', '18'],
    answer: 0, answerText: '12',
    hint: '调用了两次 dbl：dbl(dbl(3))。',
    steps: [
      '内层 <code>fn(3)</code> 返回 <code>6</code>，外层 <code>fn(6)</code> 返回 <code>12</code>。'
    ],
    pitfall: '函数名 dbl 传参时会自动转成函数指针，直接写 fn(x) 或 (*fn)(x) 效果完全等价。'
  },
  {
    id: 'ptr_19', cat: 'pointer', type: 'output', diff: '基础',
    sub: '双指针原地交换与奇偶判断', filename: 'swap_ptr.c',
    prompt: '下面通过指针交换数组首尾元素，输出什么？',
    code: `#include <stdio.h>
void swap(int *x, int *y) {
    int t = *x; *x = *y; *y = t;
}
int main() {
    int a[4] = {1, 2, 3, 4};
    swap(a, a + 3);
    swap(&a[1], &a[2]);
    printf("%d %d %d %d", a[0], a[1], a[2], a[3]);
    return 0;
}`,
    options: ['4 3 2 1', '4 2 3 1', '1 3 2 4', '3 4 1 2'],
    answer: 0, answerText: '4 3 2 1',
    hint: '先换下标 0 和 3，再换下标 1 和 2。',
    steps: [
      '<code>swap(a, a + 3)</code> 交换 <code>a[0]</code> 和 <code>a[3]</code> 得 <code>{4, 2, 3, 1}</code>。',
      '<code>swap(&a[1], &a[2])</code> 交换中间两个得 <code>{4, 3, 2, 1}</code>。'
    ],
    pitfall: 'a + i 和 &a[i] 在 C/C++ 中含义完全等价。'
  },
  {
    id: 'ptr_20', cat: 'pointer', type: 'output', diff: '提高',
    sub: '指针的负下标 p[-1]', filename: 'neg_index.c',
    prompt: '指针竟然也能用负数下标！下面代码合法且输出什么？',
    code: `#include <stdio.h>
int main() {
    int a[5] = {10, 20, 30, 40, 50};
    int *p = &a[3];
    printf("%d %d", p[-1], p[-3]);
    return 0;
}`,
    options: ['30 10', '编译报错：下标不能为负', '20 10', '40 20'],
    answer: 0, answerText: '30 10',
    hint: 'p[k] 永远按 *(p + k) 展开，只要目标还在数组范围内就完全合法！',
    steps: [
      '<code>p</code> 指向 <code>a[3]</code>（40）。',
      '<code>p[-1]</code> 等价于 <code>*(p - 1) = a[2] = 30</code>；<code>p[-3]</code> 等价于 <code>*(p - 3) = a[0] = 10</code>。'
    ],
    pitfall: '不要被负下标吓到，只要退回后没越出原数组左边界，p[-k] 就是完全合法的语法。'
  },
  {
    id: 'ptr_21', cat: 'pointer', type: 'output', diff: '提高',
    sub: '数组名不能做自增左值', filename: 'arr_not_lval.c',
    prompt: '下面代码中哪一行在 VS 里会直接编译报错？',
    code: `int a[3] = {1, 2, 3};
int *p = a;
p++;        // 行 3
*(a + 1);   // 行 4
a++;        // 行 5`,
    options: ['行 5：数组名 a 不是可修改的指针变量，不能执行 a++', '行 3：p++ 不能对数组指针自增', '行 4：数组名不能做 + 1 运算', '全部合法'],
    answer: 0, answerText: '行 5 编译报错：数组名不是可修改的左值',
    hint: '数组名可以在表达式中退化为首元素地址，但它本身不是指针变量，不能被重新赋值或自增。',
    steps: [
      '<code>p</code> 是指针变量，可以 <code>p++</code>；<code>a + 1</code> 只是算出一个地址值，没有修改 <code>a</code>。',
      '<code>a++</code> 试图修改数组名本身，VS 直接报错 <code>C2105: "++" 需要左值</code>。'
    ],
    pitfall: '记住：数组不等于指针！只有在多数表达式中数组名会隐式转成首元素指针。'
  },
  {
    id: 'ptr_22', cat: 'pointer', type: 'output', diff: '基础',
    sub: 'void* 通用指针必须强转后才能解引用', filename: 'void_ptr.c',
    prompt: '下面代码用 void* 传递整数地址并强转读取，输出什么？',
    code: `#include <stdio.h>
int main() {
    int x = 77;
    void *vp = &x;
    int *ip = (int *)vp;
    *ip += 3;
    printf("%d", x);
    return 0;
}`,
    options: ['80', '77', '编译报错：void* 不能接收 &x', '0'],
    answer: 0, answerText: '80',
    hint: 'void* 可以接收任意类型对象地址，但不能直接 *vp，强转回 int* 后就能正常读写。',
    steps: [
      '<code>vp</code> 保存了 <code>x</code> 的地址；强转回 <code>int*</code> 给 <code>ip</code> 后，<code>*ip += 3</code> 直接修改 <code>x</code> 为 <code>80</code>。'
    ],
    pitfall: 'void* 不能直接解引用，也不能在标准 C/C++ 里做 vp++ 算术运算（因为编译器不知道步长是几字节）。'
  },
  {
    id: 'ptr_23', cat: 'pointer', type: 'output', diff: '提高',
    sub: '指针与三目运算结合返回较大值地址', filename: 'max_ptr.c',
    prompt: '函数返回较大数的地址，主函数把它清零，输出什么？',
    code: `#include <stdio.h>
int* maxPtr(int *x, int *y) {
    return (*x > *y) ? x : y;
}
int main() {
    int a = 12, b = 8;
    *maxPtr(&a, &b) = 0;
    printf("%d %d", a, b);
    return 0;
}`,
    options: ['0 8', '12 0', '12 8', '0 0'],
    answer: 0, answerText: '0 8',
    hint: '返回的指针是主函数里 a 的地址（不是局部变量地址！），所以安全且直接改掉了 a。',
    steps: [
      '<code>*x = 12 > *y = 8</code>，所以 <code>maxPtr</code> 返回 <code>&a</code>。',
      '<code>*(&a) = 0</code> 把 <code>a</code> 改为 <code>0</code>，<code>b</code> 保持 <code>8</code>。'
    ],
    pitfall: '返回“外部传进来的指针”是安全的；只有返回“函数内局部变量的指针”才是悬空指针。'
  },
  {
    id: 'ptr_24', cat: 'pointer', type: 'output', diff: '提高',
    sub: 'typedef 定义函数指针别名简化代码', filename: 'typedef_fp.c',
    prompt: '下面使用 typedef 定义了函数指针类型 Op，运行后输出什么？',
    code: `#include <stdio.h>
typedef int (*Op)(int, int);
int sub(int a, int b) { return a - b; }
int run(Op f, int x, int y) { return f(x, y); }
int main() {
    printf("%d", run(sub, 15, 6));
    return 0;
}`,
    options: ['9', '-9', '21', '编译报错'],
    answer: 0, answerText: '9',
    hint: 'Op 就是 int (*)(int, int) 的别名，run(sub, 15, 6) 即调用 sub(15, 6)。',
    steps: [
      '<code>typedef int (*Op)(int, int);</code> 让函数指针声明像普通类型一样清爽。',
      '<code>run(sub, 15, 6)</code> 执行 <code>15 - 6 = 9</code>。'
    ],
    pitfall: '在 C++ 中更推荐用 using Op = int(*)(int, int);，左边是别名右边是类型，可读性比 typedef 好得多。'
  },
  {
    id: 'ptr_25', cat: 'pointer', type: 'output', diff: '基础',
    sub: '字符串拷贝循环 while(*dst++ = *src++)', filename: 'my_strcpy.c',
    prompt: '经典的指针字符串拷贝函数执行完后，buf 输出什么？',
    code: `#include <stdio.h>
void mycpy(char *dst, const char *src) {
    while ((*dst++ = *src++) != '\\0') {}
}
int main() {
    char buf[16] = "XXXXXXXX";
    mycpy(buf, "Hi!");
    printf("%s", buf);
    return 0;
}`,
    options: ['Hi!', 'Hi!XXXXX', 'XXXXXXXX', 'Hi'],
    answer: 0, answerText: 'Hi!',
    hint: '拷贝结束前先把 \'\\0\' 写进 dst[3]，再发现等于 \'\\0\' 跳出循环。',
    steps: [
      '依次写入 <code>\'H\', \'i\', \'!\', \'\\0\'</code> 到 <code>buf[0..3]</code>。',
      '虽然 <code>buf[4..7]</code> 还是 <code>X</code>，但 <code>printf("%s")</code> 遇到 <code>buf[3]</code> 的 <code>\'\\0\'</code> 就停下，输出 <code>Hi!</code>。'
    ],
    pitfall: '务必保证目标数组 buf 容量 >= strlen(src) + 1，否则会写爆缓冲区。'
  },
  {
    id: 'ptr_26', cat: 'pointer', type: 'output', diff: '基础',
    sub: '指针遍历数组求和', filename: 'ptr_sum.c',
    prompt: '使用哨兵尾指针 end 遍历数组求和，输出是多少？',
    code: `#include <stdio.h>
int main() {
    int a[] = {3, 6, 9, 12};
    int sum = 0;
    for (int *p = a; p < a + 4; p++) {
        sum += *p;
    }
    printf("%d", sum);
    return 0;
}`,
    options: ['30', '18', '21', '越界崩溃'],
    answer: 0, answerText: '30',
    hint: 'a + 4 指向尾后哨兵，C/C++ 标准明确允许拿尾后指针做 < 或 != 比较（只要不解引用它）。',
    steps: [
      '<code>p</code> 依次指向 3、6、9、12，累加得 <code>30</code>。',
      '当 <code>p == a + 4</code> 时退出循环，这就是 C++ 迭代器 <code>[begin, end)</code> 的设计雏形。'
    ],
    pitfall: '尾后指针 a + n 可以参与比较，但绝对不能解引用 *(a + n)。'
  },
  {
    id: 'ptr_27', cat: 'pointer', type: 'output', diff: '提高',
    sub: '指针变量交换 vs 指向值交换', filename: 'ptr_swap_val.c',
    prompt: '下面代码中 swapPtr 只交换了两个局部变量 p 和 q 的指向，输出什么？',
    code: `#include <stdio.h>
int main() {
    int a = 1, b = 2;
    int *p = &a, *q = &b;
    int *t = p; p = q; q = t;
    printf("%d %d %d %d", a, b, *p, *q);
    return 0;
}`,
    options: ['1 2 2 1', '2 1 2 1', '1 2 1 2', '2 1 1 2'],
    answer: 0, answerText: '1 2 2 1',
    hint: '交换指针指向不会改动原变量 a 和 b 里的值！',
    steps: [
      '<code>p</code> 改指向 <code>b</code>（2），<code>q</code> 改指向 <code>a</code>（1），但 <code>a</code> 和 <code>b</code> 本身没变。',
      '输出 <code>1 2 2 1</code>。'
    ],
    pitfall: '区分“换指针（改门牌号）”和“换内容（搬屋里的家具）”。'
  },
  {
    id: 'ptr_28', cat: 'pointer', type: 'output', diff: '提高',
    sub: 'malloc 分配与 calloc 自动清零区别', filename: 'calloc_zero.c',
    prompt: '使用 calloc 申请 4 个 int 后立刻打印，结果是？',
    code: `#include <stdio.h>
#include <stdlib.h>
int main() {
    int *p = (int *)calloc(4, sizeof(int));
    if (p) {
        p[2] = 9;
        printf("%d %d %d", p[0], p[2], p[3]);
        free(p);
    }
    return 0;
}`,
    options: ['0 9 0', '随机值 9 随机值', '编译报错', '9 9 9'],
    answer: 0, answerText: '0 9 0',
    hint: 'malloc 申请的内存里面是随机脏数据，calloc 会把所有字节全部清零！',
    steps: [
      '<code>calloc(4, sizeof(int))</code> 分配 4 个 <code>int</code> 并自动初始化为全 <code>0</code>。',
      '修改 <code>p[2] = 9</code> 后打印 <code>0 9 0</code>，最后正常 <code>free(p)</code>。'
    ],
    pitfall: '在 C++ 中尽量避免 malloc/free（因为它们不调用类的构造函数和析构函数），请用 vector 或 new/delete。'
  },
  {
    id: 'ptr_29', cat: 'pointer', type: 'output', diff: '提高',
    sub: '二维数组行指针解引用等价写法', filename: 'mat_ptr2.c',
    prompt: '下面访问二维数组元素的指针表达式输出什么？',
    code: `#include <stdio.h>
int main() {
    int a[3][2] = { {1, 2}, {3, 4}, {5, 6} };
    printf("%d %d", *(*(a + 2) + 1), *(a[1] + 1));
    return 0;
}`,
    options: ['6 4', '5 4', '6 3', '4 6'],
    answer: 0, answerText: '6 4',
    hint: '*(a + i) 就是第 i 行首地址 a[i]，再 + j 后解引用就是 a[i][j]。',
    steps: [
      '<code>*(*(a + 2) + 1)</code> 等价于 <code>a[2][1] = 6</code>。',
      '<code>*(a[1] + 1)</code> 等价于 <code>a[1][1] = 4</code>。'
    ],
    pitfall: '牢记万能翻译公式：a[i][j] == *(a[i] + j) == *(*(a + i) + j)。'
  },
  {
    id: 'ptr_30', cat: 'pointer', type: 'output', diff: '基础',
    sub: '字符串字面量比较与首字符判断', filename: 'ptr_first_ch.c',
    prompt: '下面代码统计字符串中有几个字母 \'a\'，输出结果是？',
    code: `#include <stdio.h>
int main() {
    const char *p = "banana";
    int cnt = 0;
    while (*p) {
        if (*p == 'a') cnt++;
        p++;
    }
    printf("%d", cnt);
    return 0;
}`,
    options: ['3', '2', '4', '6'],
    answer: 0, answerText: '3',
    hint: 'while (*p) 等价于 while (*p != \'\\0\')，数一下 banana 里有几个 a。',
    steps: [
      '<code>b-a-n-a-n-a</code> 中下标 1、3、5 都是 <code>\'a\'</code>，共 <code>3</code> 个。'
    ],
    pitfall: '区分 while (p)（判断指针本身非空，p++ 会死循环崩溃！）和 while (*p)（判断当前字符不是 \\0）。'
  },

  // ==================== 数组与结构体扩容 (20 题) ====================
  {
    id: 'arr_11', cat: 'array_struct', type: 'output', diff: '基础',
    sub: '结构体含数组成员的大小计算', filename: 'struct_arr_sz.c',
    prompt: '64 位 VS 默认对齐下，下面结构体占多少字节？',
    code: `#include <stdio.h>
struct Node {
    char name[5];
    int id;
};
int main() {
    printf("%zu", sizeof(struct Node));
    return 0;
}`,
    options: ['12', '9', '8', '16'],
    answer: 0, answerText: '12',
    hint: 'name[5] 占偏移 0~4，接下来 int id 要 4 字节对齐只能从偏移 8 开始！',
    steps: [
      '<code>name[5]</code> 占偏移 0~4（5 字节），跳过 5~7（补 3 字节）。',
      '<code>int id</code> 占偏移 8~11（4 字节），总大小 <code>12</code> 字节（是 4 的倍数）。'
    ],
    pitfall: '字符数组 char name[5] 的对齐值仍是 1，但后面的 int 必须对齐到 4 的倍数。'
  },
  {
    id: 'arr_12', cat: 'array_struct', type: 'output', diff: '提高',
    sub: '嵌套结构体的对齐值规则', filename: 'nested_align.c',
    prompt: '下面结构体 Outer 包含了一个 Inner，64 位 VS 下 sizeof(struct Outer) 是多少？',
    code: `#include <stdio.h>
struct Inner { char c; double d; };
struct Outer { char tag; struct Inner in; };
int main() {
    printf("%zu", sizeof(struct Outer));
    return 0;
}`,
    options: ['24', '17', '20', '32'],
    answer: 0, answerText: '24',
    hint: 'Inner 自身大小是 16、最大对齐值是 8；Outer 中 in 必须对齐到 8 的倍数！',
    trace: [
      { step: 'struct Inner', state: 'c(0) + pad(1~7) + d(8~15) = 16 字节，对齐值 8' },
      { step: 'struct Outer', state: 'tag(0) + pad(1~7) + in(8~23) = 24 字节' }
    ],
    steps: [
      '<code>struct Inner</code> 大小为 <code>16</code>，对齐要求等于其最大成员 <code>double</code> 即 <code>8</code>。',
      '在 <code>Outer</code> 中，<code>tag</code> 在偏移 0，补 7 字节空洞后 <code>in</code> 放偏移 8~23，总计 <code>24</code> 字节。'
    ],
    pitfall: '嵌套结构体不是按“子结构体总大小”对齐，而是按“子结构体内部最大基本成员的对齐值”对齐！'
  },
  {
    id: 'arr_13', cat: 'array_struct', type: 'output', diff: '基础',
    sub: 'enum 枚举默认自增值', filename: 'enum_val.c',
    prompt: '下面 C/C++ 枚举中给部分成员指定了值，输出结果是？',
    code: `#include <stdio.h>
enum Color { RED = 2, GREEN, BLUE = 10, YELLOW };
int main() {
    printf("%d %d", GREEN, YELLOW);
    return 0;
}`,
    options: ['3 11', '1 3', '3 10', '2 11'],
    answer: 0, answerText: '3 11',
    hint: '未显式赋值的枚举项默认等于前一项的值 + 1。',
    steps: [
      '<code>RED = 2</code> -> <code>GREEN = 3</code>；<code>BLUE = 10</code> -> <code>YELLOW = 11</code>。'
    ],
    pitfall: 'C++11 推荐使用 enum class Color 强类型枚举，避免枚举名污染外部命名空间。'
  },
  {
    id: 'arr_14', cat: 'array_struct', type: 'output', diff: '基础',
    sub: '结构体整体赋值是按成员逐个拷贝', filename: 'struct_copy.c',
    prompt: '结构体变量之间可以直接用 = 赋值吗？下面输出什么？',
    code: `#include <stdio.h>
struct Box { int a[2]; int v; };
int main() {
    struct Box b1 = {{10, 20}, 3};
    struct Box b2 = b1;
    b2.a[0] = 99;
    printf("%d %d", b1.a[0], b2.a[0]);
    return 0;
}`,
    options: ['10 99', '99 99', '编译报错：结构体含数组不能直接赋值', '10 10'],
    answer: 0, answerText: '10 99',
    hint: '虽然普通数组不能直接 a2 = a1，但包在结构体里的数组会随结构体整份深拷贝！',
    steps: [
      '<code>b2 = b1</code> 会把整个 <code>Box</code>（包含数组成员 <code>a[2]</code> 的全部元素）完整复制一份。',
      '修改 <code>b2.a[0] = 99</code> 不影响 <code>b1.a[0]</code>，输出 <code>10 99</code>。'
    ],
    pitfall: '数组成员包在 struct 里是值拷贝（独立内存），但如果是指针成员 int *p，结构体赋值就只是浅拷贝地址！'
  },
  {
    id: 'arr_15', cat: 'array_struct', type: 'output', diff: '基础',
    sub: '二维数组缺省行数自动推算', filename: 'mat_rows.c',
    prompt: '二维数组省略第一维行数，下面输出行数和 a[1][1]：',
    code: `#include <stdio.h>
int main() {
    int a[][3] = {1, 2, 3, 4, 5};
    int rows = (int)(sizeof(a) / sizeof(a[0]));
    printf("%d %d", rows, a[1][1]);
    return 0;
}`,
    options: ['2 5', '2 0', '3 5', '编译报错：必须写明行数'],
    answer: 0, answerText: '2 5',
    hint: '每行 3 个数，5 个初值需要 2 行，缺的第 6 格自动补 0。',
    steps: [
      '第 0 行 <code>{1, 2, 3}</code>，第 1 行 <code>{4, 5, 0}</code>，所以共 <code>2</code> 行，<code>a[1][1] = 5</code>。'
    ],
    pitfall: '初始化二维数组可以省行数，但绝对不能省列数！'
  },
  {
    id: 'arr_16', cat: 'array_struct', type: 'output', diff: '基础',
    sub: '数组元素循环右移 1 位', filename: 'shift_right.c',
    prompt: '从后往前挪动数组元素实现循环右移 1 位，输出什么？',
    code: `#include <stdio.h>
int main() {
    int a[4] = {1, 2, 3, 4};
    int last = a[3];
    for (int i = 3; i > 0; i--) a[i] = a[i - 1];
    a[0] = last;
    printf("%d %d %d %d", a[0], a[1], a[2], a[3]);
    return 0;
}`,
    options: ['4 1 2 3', '2 3 4 1', '4 4 4 4', '4 1 1 1'],
    answer: 0, answerText: '4 1 2 3',
    hint: '往右挪必须从右往左遍历（i 递减），这样才不会把后面的数提前覆盖掉。',
    steps: [
      '先存 <code>last = 4</code>，依次令 <code>a[3]=3, a[2]=2, a[1]=1</code>，最后 <code>a[0]=4</code>，结果 <code>4 1 2 3</code>。'
    ],
    pitfall: '如果循环写反从 i=1 往右赋 a[i]=a[i-1]，整个数组会全部被覆盖成第一个元素！'
  },
  {
    id: 'arr_17', cat: 'array_struct', type: 'output', diff: '基础',
    sub: '前缀和数组区间查询', filename: 'prefix_sum.c',
    prompt: '下面利用前缀和数组 pre 求原数组下标 [1, 3] 的区间和，输出多少？',
    code: `#include <stdio.h>
int main() {
    int a[4] = {2, 5, 3, 7};
    int pre[5] = {0};
    for (int i = 0; i < 4; i++) pre[i + 1] = pre[i] + a[i];
    printf("%d", pre[4] - pre[1]);
    return 0;
}`,
    options: ['15', '17', '10', '8'],
    answer: 0, answerText: '15',
    hint: 'pre[k] 表示前 k 个元素的和（a[0..k-1]），pre[4] - pre[1] 即 a[1] + a[2] + a[3]。',
    steps: [
      '<code>pre = {0, 2, 7, 10, 17}</code>。',
      '<code>pre[4] - pre[1] = 17 - 2 = 15</code>（正好等于 <code>5 + 3 + 7</code>）。'
    ],
    pitfall: '前缀和数组多开一格放 pre[0] = 0，算任意 [L, R] 区间和统一写 pre[R + 1] - pre[L]，不用特判 L == 0。'
  },
  {
    id: 'arr_18', cat: 'array_struct', type: 'output', diff: '基础',
    sub: '方阵主副对角线元素求和', filename: 'diag_sum.c',
    prompt: '下面代码计算 3×3 矩阵的主对角线之和，输出多少？',
    code: `#include <stdio.h>
int main() {
    int m[3][3] = { {1, 2, 3}, {4, 5, 6}, {7, 8, 9} };
    int s = 0;
    for (int i = 0; i < 3; i++) s += m[i][i] + m[i][2 - i];
    printf("%d", s);
    return 0;
}`,
    options: ['30', '25', '15', '20'],
    answer: 0, answerText: '30',
    hint: '注意中心点 m[1][1] = 5 在两条对角线上都被加了一次！',
    steps: [
      '主对角线 <code>1 + 5 + 9 = 15</code>，副对角线 <code>3 + 5 + 7 = 15</code>。',
      '代码没减重复中心元素，总和输出 <code>30</code>。'
    ],
    pitfall: 'PTA 矩阵对角线求和题一定要看清题干：奇数阶方阵中心交点要不要去重（若要去重记得减去 m[n/2][n/2]）！'
  },
  {
    id: 'arr_19', cat: 'array_struct', type: 'output', diff: '提高',
    sub: '结构体数组按多字段条件查找最高分', filename: 'struct_max.c',
    prompt: '遍历结构体数组按分数找最高（同分保留靠前者），输出哪个学号？',
    code: `#include <stdio.h>
struct Stu { int id; int sc; };
int main() {
    struct Stu a[3] = { {1, 88}, {2, 95}, {3, 95} };
    int best = 0;
    for (int i = 1; i < 3; i++) {
        if (a[i].sc > a[best].sc) best = i;
    }
    printf("%d %d", a[best].id, a[best].sc);
    return 0;
}`,
    options: ['2 95', '3 95', '1 88', '2 88'],
    answer: 0, answerText: '2 95',
    hint: '比较条件是严格大于 >，同分时不更新 best。',
    steps: [
      '<code>i=1</code>：95 > 88，<code>best = 1</code>（学号 2）。',
      '<code>i=2</code>：95 > 95 为假，不更新，最终输出 <code>2 95</code>。'
    ],
    pitfall: '审清 PTA 题干要求“同分输出最先出现还是最后出现”，差一个等号（> vs >=）结果就不同。'
  },
  {
    id: 'arr_20', cat: 'array_struct', type: 'output', diff: '基础',
    sub: '字符数组统计英文字母频次（桶计数）', filename: 'bucket_char.c',
    prompt: '用长度为 26 的桶数组统计小写字母出现次数，输出什么？',
    code: `#include <stdio.h>
int main() {
    const char *s = "abacaba";
    int cnt[26] = {0};
    for (int i = 0; s[i]; i++) cnt[s[i] - 'a']++;
    printf("%d %d", cnt[0], cnt[1]);
    return 0;
}`,
    options: ['4 2', '3 2', '4 1', '2 4'],
    answer: 0, answerText: '4 2',
    hint: 'cnt[0] 统计 \'a\'，cnt[1] 统计 \'b\'。',
    steps: [
      '<code>"abacaba"</code> 中 <code>a</code> 出现 4 次，<code>b</code> 出现 2 次，<code>c</code> 出现 1 次。',
      '输出 <code>4 2</code>。'
    ],
    pitfall: '用 s[i] - \'a\' 当下标前，如果输入可能含大写字母或空格，务必先判断 s[i] >= \'a\' && s[i] <= \'z\' 防越界！'
  },
  {
    id: 'arr_21', cat: 'array_struct', type: 'output', diff: '提高',
    sub: '结构体位域 bit-field 大小与截断', filename: 'bitfield.c',
    prompt: '结构体中使用 3 位无符号位域，给它赋值 10 会发生什么？',
    code: `#include <stdio.h>
struct Flag {
    unsigned int val : 3;
};
int main() {
    struct Flag f;
    f.val = 10;
    printf("%u", f.val);
    return 0;
}`,
    options: ['2', '10', '7', '0'],
    answer: 0, answerText: '2',
    hint: '3 位无符号整数只能存 0~7（即对 8 取模），10 的二进制是 1010，截断保留低 3 位 010。',
    steps: [
      '<code>10</code> 二进制为 <code>1010</code>，3 位位域截断高位只留低 3 位 <code>010</code>，等于 <code>2</code>。'
    ],
    pitfall: '位域常用于底层协议和嵌入式省内存，注意不要超出位宽范围。'
  },
  {
    id: 'arr_22', cat: 'array_struct', type: 'output', diff: '基础',
    sub: 'ASCII 码大小写转换与数字字符转整数', filename: 'ascii_conv.c',
    prompt: '下面字符算术运算后输出什么？',
    code: `#include <stdio.h>
int main() {
    char c = 'g';
    char d = '7';
    printf("%c %d", c - 'a' + 'A', d - '0' + 3);
    return 0;
}`,
    options: ['G 10', 'g 10', 'G 58', 'F 10'],
    answer: 0, answerText: 'G 10',
    hint: '小写转大写：c - \'a\' + \'A\'；数字字符转整数：d - \'0\'。',
    steps: [
      '<code>\'g\' - \'a\' + \'A\'</code> 得到大写 <code>\'G\'</code>。',
      '<code>\'7\' - \'0\'</code> 得到整数 <code>7</code>，加 3 得 <code>10</code>。'
    ],
    pitfall: '字符 \'7\' 的 ASCII 码是 55 不是 7，做数值运算前一定要减 \'0\'！'
  },
  {
    id: 'arr_23', cat: 'array_struct', type: 'output', diff: '基础',
    sub: 'typedef 给指针起别名的常见坑', filename: 'typedef_ptr.c',
    prompt: '下面用 typedef 定义了 IntPtr，关于 p1 和 p2 的类型判断正确的是？',
    code: `typedef int* IntPtr;
#define INT_PTR int*
IntPtr p1, p2;
INT_PTR q1, q2;`,
    options: ['p1、p2 都是 int*；但 q1 是 int*，q2 只是普通 int', 'p1、p2、q1、q2 全都是 int*', 'p2 和 q2 都是普通 int', '编译报错'],
    answer: 0, answerText: 'p1、p2 都是 int*；q1 是 int*，q2 只是 int',
    hint: '#define 是纯文本替换，展开成 int* q1, q2;，星号只跟着 q1！',
    steps: [
      '<code>typedef</code> 创建了真实类型别名，<code>p1</code> 和 <code>p2</code> 都是 <code>int*</code>。',
      '宏 <code>INT_PTR q1, q2;</code> 展开为 <code>int* q1, q2;</code>，其中 <code>q2</code> 只是普通 <code>int</code>。'
    ],
    pitfall: '一行尽量只声明一个指针变量，且类型别名一律用 typedef / using，别用 #define！'
  },
  {
    id: 'arr_24', cat: 'array_struct', type: 'output', diff: '基础',
    sub: '数组名 sizeof 与指针 sizeof 混算', filename: 'arr_sizeof_cnt.c',
    prompt: '用 sizeof(a)/sizeof(a[0]) 求局部数组元素个数，输出什么？',
    code: `#include <stdio.h>
int main() {
    double a[] = {1.5, 2.5, 3.5};
    printf("%zu %zu", sizeof(a), sizeof(a) / sizeof(a[0]));
    return 0;
}`,
    options: ['24 3', '12 3', '8 1', '24 8'],
    answer: 0, answerText: '24 3',
    hint: '每个 double 占 8 字节，3 个 double 共 24 字节。',
    steps: [
      '<code>sizeof(a) = 3 * 8 = 24</code>，<code>sizeof(a[0]) = 8</code>，相除得元素个数 <code>3</code>。'
    ],
    pitfall: 'sizeof(a)/sizeof(a[0]) 只在数组定义所在作用域有效，传进函数后数组退化成指针就会算错！'
  },
  {
    id: 'arr_25', cat: 'array_struct', type: 'output', diff: '提高',
    sub: 'C++ std::array 不退化且自带 .size()', filename: 'std_array.cpp',
    prompt: '现代 C++ 用 std::array 替代原生数组，下面输出什么？',
    code: `#include <iostream>
#include <array>
using namespace std;
void show(const array<int, 3>& a) {
    cout << a.size() << " " << a.back();
}
int main() {
    array<int, 3> a = {4, 8, 12};
    show(a);
    return 0;
}`,
    options: ['3 12', '12 12', '3 4', '编译报错'],
    answer: 0, answerText: '3 12',
    hint: 'std::array 传参不会退化成指针，size() 是元素个数，back() 是最后一个元素。',
    steps: [
      '<code>a.size() == 3</code>，<code>a.back() == 12</code>，输出 <code>3 12</code>。'
    ],
    pitfall: '定长小数组在 C++ 里可以用 std::array，既有原生数组的零开销，又不会退化丢长度。'
  },
  {
    id: 'arr_26', cat: 'array_struct', type: 'output', diff: '基础',
    sub: '字符串拼接 strcat 后的长度变化', filename: 'strcat_demo.c',
    prompt: '下面字符数组足够大，拼接后的输出和长度是？',
    code: `#include <stdio.h>
#include <string.h>
int main() {
    char a[20] = "Hi ";
    strcat(a, "VS");
    printf("%s %zu", a, strlen(a));
    return 0;
}`,
    options: ['Hi VS 5', 'HiVS 4', 'Hi VS 6', 'Hi VS 20'],
    answer: 0, answerText: 'Hi VS 5',
    hint: '注意 "Hi " 里面包含 1 个空格字符！',
    steps: [
      '拼接后 <code>a</code> 为 <code>"Hi VS"</code>，5 个字符（H、i、空格、V、S），<code>strlen</code> 返回 <code>5</code>。'
    ],
    pitfall: 'VS 里直接用 strcat 会提示 C4996，C++ 项目直接用 std::string 的 + 拼接最省心安全。'
  },
  {
    id: 'arr_27', cat: 'array_struct', type: 'output', diff: '提高',
    sub: '结构体数组原地逆置', filename: 'rev_struct.c',
    prompt: '反转结构体数组后，首尾两个节点的 id 是？',
    code: `#include <stdio.h>
struct P { int id; };
int main() {
    struct P a[3] = {{10}, {20}, {30}};
    struct P tmp = a[0]; a[0] = a[2]; a[2] = tmp;
    printf("%d %d", a[0].id, a[2].id);
    return 0;
}`,
    options: ['30 10', '10 30', '20 30', '30 20'],
    answer: 0, answerText: '30 10',
    hint: '结构体变量可以直接整体互换，不用逐个字段手抄。',
    steps: [
      '交换 <code>a[0]</code> 和 <code>a[2]</code> 后，<code>a[0].id = 30</code>，<code>a[2].id = 10</code>。'
    ],
    pitfall: '在 C++ 中直接调用 std::swap(a[0], a[2]) 更简洁不易写错。'
  },
  {
    id: 'arr_28', cat: 'array_struct', type: 'output', diff: '提高',
    sub: '空结构体在 C++ 中的 sizeof', filename: 'empty_struct.cpp',
    prompt: '在 C++ 中定义一个没有任何成员的空结构体 struct Empty {};，sizeof(Empty) 是多少？',
    code: `#include <iostream>
struct Empty {};
int main() {
    std::cout << sizeof(Empty);
    return 0;
}`,
    options: ['1', '0', '4', '8'],
    answer: 0, answerText: '1',
    hint: 'C++ 要求两个不同对象必须拥有不同的内存地址，所以空类/空结构体至少占 1 字节占位！',
    steps: [
      '如果空对象大小为 0，数组 <code>Empty arr[2]</code> 的两个元素地址就会重叠。',
      '因此 C++ 标准规定空类/空结构体大小至少为 <code>1</code> 字节。'
    ],
    pitfall: '这是考研复试和 C++ 面试的超级经典题，一定记住是 1 不是 0！'
  },
  {
    id: 'arr_29', cat: 'array_struct', type: 'output', diff: '基础',
    sub: '二维数组转置下标关系', filename: 'transpose.c',
    prompt: '把 2×3 矩阵转置到 3×2 矩阵 b 中，b[2][1] 等于多少？',
    code: `#include <stdio.h>
int main() {
    int a[2][3] = { {1, 2, 3}, {4, 5, 6} };
    int b[3][2];
    for (int i = 0; i < 2; i++)
        for (int j = 0; j < 3; j++)
            b[j][i] = a[i][j];
    printf("%d", b[2][1]);
    return 0;
}`,
    options: ['6', '3', '5', '4'],
    answer: 0, answerText: '6',
    hint: 'b[j][i] = a[i][j]，所以 b[2][1] 来自 a[1][2]。',
    steps: [
      '<code>b[2][1] = a[1][2] = 6</code>。'
    ],
    pitfall: '非方阵转置必须开新数组 b[列][行]，不能在原数组上直接原地交换！'
  },
  {
    id: 'arr_30', cat: 'array_struct', type: 'output', diff: '基础',
    sub: '全局变量数组默认全零初始化', filename: 'global_arr.c',
    prompt: '全局数组没有写初值，程序运行输出什么？',
    code: `#include <stdio.h>
int g[5];
int main() {
    printf("%d %d", g[0], g[4]);
    return 0;
}`,
    options: ['0 0', '随机垃圾值', '编译报错', '1 5'],
    answer: 0, answerText: '0 0',
    hint: '全局变量和 static 数组放在静态数据区（BSS 段），程序启动前由系统自动清零。',
    steps: [
      '静态存储期对象默认零初始化，所以 <code>g[0]</code> 和 <code>g[4]</code> 必定都是 <code>0</code>。'
    ],
    pitfall: '大数组（比如 int a[1000000]）也建议放全局或改用 vector，放 main 局部栈上很容易爆栈（VS 默认栈大小仅 1MB）！'
  },

  // ==================== 排序、查找、多文件与预处理扩容 (25 题) ====================
  {
    id: 'sm_11', cat: 'sort_multifile', type: 'output', diff: '基础',
    sub: '冒泡排序提前结束标志 swapped 优化', filename: 'bubble_opt.c',
    prompt: '数组本来已经有序，加上 swapped 标志优化后，外层循环一共跑了几趟？',
    code: `#include <stdio.h>
int main() {
    int a[5] = {1, 2, 3, 4, 5};
    int passes = 0;
    for (int i = 0; i < 4; i++) {
        int swapped = 0;
        passes++;
        for (int j = 0; j < 4 - i; j++) {
            if (a[j] > a[j + 1]) { swapped = 1; }
        }
        if (!swapped) break;
    }
    printf("%d", passes);
    return 0;
}`,
    options: ['1', '4', '5', '0'],
    answer: 0, answerText: '1',
    hint: '第一趟扫描完发现一次交换都没发生，说明数组已经完全有序，直接 break！',
    steps: [
      '<code>i=0</code> 跑完内层没有任何交换，<code>swapped == 0</code>，触发 <code>break</code>，所以 <code>passes = 1</code>。',
      '这就是为什么优化后的冒泡排序最好时间复杂度是 <code>O(n)</code>。'
    ],
    pitfall: '考题问冒泡排序最好情况比较次数时，要看代码有没有加 swapped 提前终止标志！'
  },
  {
    id: 'sm_12', cat: 'sort_multifile', type: 'output', diff: '提高',
    sub: '快速排序 Lomuto 划分第一趟结果', filename: 'qsort_part.c',
    prompt: '下面以最后一个元素 pivot = 4 为基准做 Lomuto 划分，划分完后基准 4 落在哪个下标？',
    code: `#include <stdio.h>
int main() {
    int a[] = {7, 2, 6, 1, 4};
    int pivot = a[4], i = 0;
    for (int j = 0; j < 4; j++) {
        if (a[j] <= pivot) {
            int t = a[i]; a[i] = a[j]; a[j] = t;
            i++;
        }
    }
    int t = a[i]; a[i] = a[4]; a[4] = t;
    printf("%d %d", i, a[i]);
    return 0;
}`,
    options: ['2 4', '1 4', '3 4', '0 4'],
    answer: 0, answerText: '2 4',
    hint: '数一数前 4 个数里有多少个 <= 4（只有 2 和 1 两个），i 就会自增两次变成 2！',
    steps: [
      '前 4 个元素 <code>7, 2, 6, 1</code> 中小于等于 4 的有 2 个（2 和 1），最终 <code>i = 2</code>。',
      '把基准 <code>4</code> 换到下标 <code>2</code>，输出 <code>2 4</code>。'
    ],
    pitfall: '划分完成后，基准元素一定落在了它最终排好序后的准确位置上。'
  },
  {
    id: 'sm_13', cat: 'sort_multifile', type: 'output', diff: '提高',
    sub: '归并两个有序数组核心双指针', filename: 'merge_two.c',
    prompt: '将两个升序数组归并成新数组 c，c[2] 和 c[4] 是什么？',
    code: `#include <stdio.h>
int main() {
    int a[3] = {1, 4, 7}, b[3] = {2, 3, 8}, c[6];
    int i = 0, j = 0, k = 0;
    while (i < 3 && j < 3)
        c[k++] = (a[i] <= b[j]) ? a[i++] : b[j++];
    while (i < 3) c[k++] = a[i++];
    while (j < 3) c[k++] = b[j++];
    printf("%d %d", c[2], c[4]);
    return 0;
}`,
    options: ['3 7', '4 7', '3 8', '2 7'],
    answer: 0, answerText: '3 7',
    hint: '合并结果是 {1, 2, 3, 4, 7, 8}，看下标 2 和 4。',
    steps: [
      '合并后 <code>c = {1, 2, 3, 4, 7, 8}</code>，<code>c[2] = 3</code>，<code>c[4] = 7</code>。'
    ],
    pitfall: '主循环结束后，别忘了后面那两个收尾 while，把没拷完的剩余尾巴接上去。'
  },
  {
    id: 'sm_14', cat: 'sort_multifile', type: 'output', diff: '基础',
    sub: '二分查找目标不存在时的返回值', filename: 'bsearch_miss.c',
    prompt: '在有序数组中二分查找不存在的数字 10，函数返回什么？',
    code: `#include <stdio.h>
int find(int a[], int n, int x) {
    int l = 0, r = n - 1;
    while (l <= r) {
        int m = l + (r - l) / 2;
        if (a[m] == x) return m;
        if (a[m] < x) l = m + 1;
        else r = m - 1;
    }
    return l;
}
int main() {
    int a[] = {2, 6, 12, 18};
    printf("%d", find(a, 4, 10));
    return 0;
}`,
    options: ['2', '-1', '1', '3'],
    answer: 0, answerText: '2',
    hint: '注意最后返回的是 l（而不是 -1）！跳出循环时 l 正好是 10 应该插入的位置。',
    trace: [
      { step: '轮 1', state: 'l=0,r=3,m=1, a[1]=6 < 10 -> l=2' },
      { step: '轮 2', state: 'l=2,r=3,m=2, a[2]=12 > 10 -> r=1' },
      { step: '结束', state: 'l=2 > r=1 退出，返回 l = 2' }
    ],
    steps: [
      '查找失败退出 <code>while (l <= r)</code> 时，<code>l</code> 恰好指向第一个大于目标值的位置（即插入点下标 <code>2</code>）。'
    ],
    pitfall: '理解退出时 l 指向第一个 >= target 的位置，是写透所有二分边界题的钥匙！'
  },
  {
    id: 'sm_15', cat: 'sort_multifile', type: 'output', diff: '基础',
    sub: '递归求阶乘与调用顺序', filename: 'rec_fact.c',
    prompt: '下面递归函数打印语句写在递归调用【之后】，输出顺序是什么？',
    code: `#include <stdio.h>
void f(int n) {
    if (n == 0) return;
    f(n - 1);
    printf("%d ", n);
}
int main() {
    f(3);
    return 0;
}`,
    options: ['1 2 3 ', '3 2 1 ', '0 1 2 3 ', '3 2 1 0 '],
    answer: 0, answerText: '1 2 3 ',
    hint: '先一路递归到 f(0) 返回，回溯出栈时才从内到外依次打印！',
    steps: [
      '调用栈依次压入 <code>f(3) -> f(2) -> f(1) -> f(0)</code>。',
      '<code>f(0)</code> 返回后，回溯依次打印 <code>1</code>、<code>2</code>、<code>3</code>。'
    ],
    pitfall: '打印在递归前 = 从大到小（入栈序）；打印在递归后 = 从小到大（回溯出栈序）。'
  },
  {
    id: 'sm_16', cat: 'sort_multifile', type: 'output', diff: '提高',
    sub: '递归调用次数统计（斐波那契树）', filename: 'fib_cnt.c',
    prompt: '计算 fib(4) 时，fib 函数总共被调用了几次？',
    code: `#include <stdio.h>
int calls = 0;
int fib(int n) {
    calls++;
    if (n <= 1) return n;
    return fib(n - 1) + fib(n - 2);
}
int main() {
    int v = fib(4);
    printf("%d %d", v, calls);
    return 0;
}`,
    options: ['3 9', '3 5', '5 9', '3 7'],
    answer: 0, answerText: '3 9',
    hint: '画出调用树：fib(4) 调 fib(3)+fib(2)；fib(3) 调 fib(2)+fib(1)；每个 fib(2) 调 3 次。',
    trace: [
      { step: 'fib(0), fib(1)', state: '各 1 次调用' },
      { step: 'fib(2)', state: '1 + 1 + 1 = 3 次调用，返回值 1' },
      { step: 'fib(3)', state: '1 + 3 + 1 = 5 次调用，返回值 2' },
      { step: 'fib(4)', state: '1 + 5 + 3 = 9 次调用，返回值 3' }
    ],
    steps: [
      '<code>fib(4) = fib(3) + fib(2) = 2 + 1 = 3</code>。',
      '总调用次数 <code>C(4) = 1 + C(3) + C(2) = 1 + 5 + 3 = 9</code>。'
    ],
    pitfall: '朴素递归斐波那契会重复算大量子问题，时间复杂度是指数级 O(2^n)，实际写题要用循环或记忆化。'
  },
  {
    id: 'sm_17', cat: 'sort_multifile', type: 'output', diff: '基础',
    sub: '条件编译 #ifdef 控制调试代码', filename: 'ifdef_demo.c',
    prompt: '下面代码中定义了 DEBUG 宏，未定义 RELEASE 宏，输出什么？',
    code: `#include <stdio.h>
#define DEBUG
int main() {
    int x = 1;
#ifdef DEBUG
    x += 10;
#endif
#ifndef RELEASE
    x += 100;
#endif
    printf("%d", x);
    return 0;
}`,
    options: ['111', '11', '101', '1'],
    answer: 0, answerText: '111',
    hint: '#ifdef 检查是否已定义（DEBUG 已定义 -> 真）；#ifndef 检查是否未定义（RELEASE 未定义 -> 真）。',
    steps: [
      '两个条件编译块都会保留进编译，<code>x = 1 + 10 + 100 = 111</code>。'
    ],
    pitfall: '在 Visual Studio 中，Debug 模式会自动预定义 _DEBUG 宏，可以用来只在调试时打印日志。'
  },
  {
    id: 'sm_18', cat: 'sort_multifile', type: 'output', diff: '基础',
    sub: '经典头文件保护宏 #ifndef / #define / #endif', filename: 'guard_macro.h',
    prompt: '在头文件里写 #ifndef MY_H / #define MY_H / ... / #endif 与 #pragma once 的共同作用是什么？',
    code: `#ifndef MY_UTIL_H
#define MY_UTIL_H
struct Node { int val; };
#endif`,
    options: ['防止同一个 .cpp 编译单元内因多重 #include 导致类型重复定义', '允许把普通全局函数实现直接放进头文件给多个 .cpp 共享', '加快程序运行速度', '自动导入 C++ 标准库'],
    answer: 0, answerText: '防止同一编译单元内多次包含同一个头文件造成重复定义',
    hint: '两种头文件保护机制在“单翻译单元防重复展开”上完全等价。',
    steps: [
      '第一次展开时定义宏 <code>MY_UTIL_H</code>，同一 <code>.cpp</code> 中再次 <code>#include</code> 时就会直接跳过整个文件内容。',
      'VS、GCC、Clang 均支持更简洁的 <code>#pragma once</code>。'
    ],
    pitfall: '再强调一次：头文件保护防的是“单个 .cpp 重复包含”，防不了“多个 .cpp 各自编出一份普通函数体”！'
  },
  {
    id: 'sm_19', cat: 'sort_multifile', type: 'output', diff: '基础',
    sub: '局部变量遮蔽全局变量', filename: 'scope_shadow.c',
    prompt: '函数里定义了和全局变量同名的局部变量 x，最终输出什么？',
    code: `#include <stdio.h>
int x = 100;
void f() {
    int x = 5;
    x += 1;
}
int main() {
    f();
    printf("%d", x);
    return 0;
}`,
    options: ['100', '6', '101', '编译报错'],
    answer: 0, answerText: '100',
    hint: 'f() 内部重新声明了 int x，遮蔽了全局 x，修改只影响局部副本。',
    steps: [
      '<code>f()</code> 中 <code>int x = 5;</code> 新建了一个局部变量，<code>x += 1</code> 没碰到全局 <code>x</code>，输出 <code>100</code>。'
    ],
    pitfall: '全局变量建议统一加 g_ 前缀（如 g_count），避免不小心被局部变量同名遮蔽。'
  },
  {
    id: 'sm_20', cat: 'sort_multifile', type: 'output', diff: '基础',
    sub: 'const 全局变量在 C++ 中的默认内部链接', filename: 'const_header.h',
    prompt: '在 C++ 多文件工程中，把 const int MAX_N = 100; 直接写在被多个 .cpp 包含的头文件里，会报 LNK2005 吗？',
    code: `// === consts.h ===
#pragma once
const int MAX_N = 100;`,
    options: ['不会报错！C++ 中全局 const 变量默认具有内部链接（各 .cpp 各自独立）', '一定会报 LNK2005 重定义', '编译语法错误', '只能在 C 语言中这样写'],
    answer: 0, answerText: '不会报错，C++ 全局 const 变量默认内部链接',
    hint: '这是 C++ 专门为头文件常量做的设计（C++17 还可以用 inline constexpr）。',
    steps: [
      '在 C++ 里，命名空间作用域的 <code>const</code> 变量默认等价于 <code>static const</code>（内部链接），所以放在头文件里被多个 <code>.cpp</code> 包含完全不会引发 <code>LNK2005</code>。',
      '注意：<strong>C 语言</strong>里全局 <code>const</code> 依然是外部链接，C 头文件里要写 <code>static const</code> 或 <code>#define</code>。'
    ],
    pitfall: '记住差异：C++ 头文件可以直接放 const / constexpr 常量，但不能直接放非 const 的普通全局变量定义！'
  },
  {
    id: 'sm_21', cat: 'sort_multifile', type: 'output', diff: '基础',
    sub: '函数调用前必须先声明（原型检查）', filename: 'proto_order.c',
    prompt: '在 C++ 中把 helper() 定义写在 main() 后面，且 main() 前面没写任何函数声明，VS 编译会怎样？',
    code: `#include <iostream>
int main() {
    std::cout << helper(3);
    return 0;
}
int helper(int x) { return x + 1; }`,
    options: ['编译报错 C3861：“helper”: 找不到标识符', '正常编译运行，输出 4', '链接报错 LNK2019', '输出随机值'],
    answer: 0, answerText: '编译报错 C3861：找不到标识符 helper',
    hint: 'C/C++ 编译器按从上往下的顺序扫描单个 .cpp 文件！',
    steps: [
      '编译到 <code>main</code> 第 3 行时，编译器还没见过 <code>helper</code> 的声明，立刻报 <code>C3861</code>。',
      '解决：要么把 <code>helper</code> 移到 <code>main</code> 上面，要么在 <code>main</code> 前（或 <code>.h</code> 里）加上前置声明 <code>int helper(int x);</code>。'
    ],
    pitfall: '写多文件工程时，头文件 .h 的核心意义就是把这些函数声明统一集中起来供各个 .cpp 在顶部 #include。'
  },
  {
    id: 'sm_22', cat: 'sort_multifile', type: 'output', diff: '提高',
    sub: '逗号表达式的求值结果', filename: 'comma_op.c',
    prompt: '仔细看括号里的逗号表达式，最终 a 和 b 输出多少？',
    code: `#include <stdio.h>
int main() {
    int a = 1;
    int b = (a += 2, a * 4, a + 10);
    printf("%d %d", a, b);
    return 0;
}`,
    options: ['3 13', '3 12', '1 11', '3 3'],
    answer: 0, answerText: '3 13',
    hint: '逗号表达式从左到右依次求值，整个表达式的值等于【最右边】那个表达式的值！',
    steps: [
      '先执行 <code>a += 2</code> 使 <code>a = 3</code>；接着 <code>a * 4</code> 算出 12 但没赋给任何变量；最后 <code>a + 10 = 13</code> 作为整个逗号表达式的值赋给 <code>b</code>。'
    ],
    pitfall: '没有括号时 int b = 1, 2; 是语法错或变量声明，赋值运算符 = 的优先级高于逗号运算符！'
  },
  {
    id: 'sm_23', cat: 'sort_multifile', type: 'output', diff: '基础',
    sub: '逻辑运算符 && 和 || 的短路求值', filename: 'short_circuit.c',
    prompt: '利用短路特性，下面代码执行完后 y 的值变了吗？输出什么？',
    code: `#include <stdio.h>
int main() {
    int x = 0, y = 5;
    if (x != 0 && ++y > 0) {
        y += 10;
    }
    if (x == 0 || ++y > 0) {
        x = 1;
    }
    printf("%d %d", x, y);
    return 0;
}`,
    options: ['1 5', '1 6', '1 7', '0 5'],
    answer: 0, answerText: '1 5',
    hint: '&& 左边为假就不算右边；|| 左边为真也不算右边！所以两个 ++y 都没执行！',
    steps: [
      '第一个 <code>if</code>：<code>x != 0</code> 为假，<code>&&</code> 短路跳过 <code>++y</code>。',
      '第二个 <code>if</code>：<code>x == 0</code> 为真，<code>||</code> 短路跳过 <code>++y</code>，只执行 <code>x = 1</code>。',
      '最终输出 <code>1 5</code>。'
    ],
    pitfall: '短路求值非常实用：写 if (p != nullptr && *p > 0) 可以安全防空指针崩溃，顺序千万别写反！'
  },
  {
    id: 'sm_24', cat: 'sort_multifile', type: 'output', diff: '基础',
    sub: '按位异或 ^ 找唯一出现一次的数', filename: 'xor_single.c',
    prompt: '利用 a ^ a == 0 且 a ^ 0 == a 的性质，下面代码输出什么？',
    code: `#include <stdio.h>
int main() {
    int a[] = {4, 7, 2, 7, 4};
    int ans = 0;
    for (int i = 0; i < 5; i++) ans ^= a[i];
    printf("%d", ans);
    return 0;
}`,
    options: ['2', '0', '4', '7'],
    answer: 0, answerText: '2',
    hint: '相同数字异或互相抵消变成 0，最后只剩落单的那个数。',
    steps: [
      '<code>4 ^ 4 = 0</code>，<code>7 ^ 7 = 0</code>，<code>0 ^ 2 = 2</code>。'
    ],
    pitfall: '异或满足交换律和结合律，是算法笔试 O(1) 空间找单身数字的经典技巧。'
  },
  {
    id: 'sm_25', cat: 'sort_multifile', type: 'output', diff: '提高',
    sub: '位运算优先级低于比较运算符 ==', filename: 'bit_prec.c',
    prompt: '下面表达式没给 (x & 1) 加括号！实际算出来是多少？',
    code: `#include <stdio.h>
int main() {
    int x = 6;
    int r = x & 1 == 0;
    printf("%d", r);
    return 0;
}`,
    options: ['0', '1', '6', '编译报错'],
    answer: 0, answerText: '0',
    hint: '== 的优先级高于 &！所以先算 1 == 0 得到 0，再算 6 & 0！',
    steps: [
      '表达式被编译器解析为 <code>x & (1 == 0)</code>，即 <code>6 & 0 = 0</code>。',
      '虽然 6 是偶数，却得到了假（0）！必须写成 <code>(x & 1) == 0</code>。'
    ],
    pitfall: '写位运算 & | ^ 只要和 == != 放一起，无脑给位运算加小括号！'
  },
  {
    id: 'sm_26', cat: 'sort_multifile', type: 'output', diff: '基础',
    sub: '#include "" 与 #include <> 搜索顺序', filename: 'inc_search.cpp',
    prompt: '在 Visual Studio 多文件项目中，包含自己写的头文件与包含标准库头文件，正确习惯是？',
    code: `#include <iostream>
#include "student.h"`,
    options: ['标准库用 <>（先搜系统目录），自定义头文件用 ""（优先搜当前文件同目录）', '两者完全没有任何区别，可以随便混用', '自定义头文件必须用 <>', '标准库头文件必须写 .h 后缀如 <iostream.h>'],
    answer: 0, answerText: '标准库用 <>，自定义头文件用 ""',
    hint: '双引号先找你项目自己放的目录，找不到再去搜系统目录；尖括号直接搜系统/附加包含目录。',
    steps: [
      '标准 C++ 头文件（如 <code>&lt;iostream&gt;</code>、<code>&lt;vector&gt;</code>）没有 <code>.h</code> 后缀，用尖括号 <code>&lt;&gt;</code>。',
      '自己建的头文件用双引号 <code>"student.h"</code>。'
    ],
    pitfall: '千万不要在 C++ 里写老掉牙的 #include <iostream.h>，现代 VS 早已淘汰这种写法。'
  },
  {
    id: 'sm_27', cat: 'sort_multifile', type: 'output', diff: '提高',
    sub: '排序稳定性概念辨析', filename: 'sort_stable.cpp',
    prompt: '以下四种基础排序算法中，哪一个是【不稳定】排序（相等元素的原始相对次序可能被打乱）？',
    code: `// 备选排序：
// 冒泡排序、直接插入排序、归并排序、简单选择排序`,
    options: ['简单选择排序', '冒泡排序', '直接插入排序', '归并排序'],
    answer: 0, answerText: '简单选择排序是不稳定排序',
    hint: '只做相邻比较交换的通常稳定；跨大步直接把最小值换到最前面的容易把相同元素换乱！',
    steps: [
      '反例：序列 <code>[5a, 5b, 2]</code> 用选择排序第一趟把 <code>2</code> 和 <code>5a</code> 互换变成 <code>[2, 5b, 5a]</code>，<code>5a</code> 跑到了 <code>5b</code> 后面，相对顺序被打乱。',
      '冒泡、插入、归并都是稳定排序；选择、希尔、快排、堆排是不稳定排序（口诀：<strong>快选希堆</strong>不稳定）。'
    ],
    pitfall: '记住 408 高频口诀：“快选希堆”不稳定（快排、选择、希尔、堆排）；STL 里要稳定排序用 std::stable_sort。'
  },
  {
    id: 'sm_28', cat: 'sort_multifile', type: 'output', diff: '基础',
    sub: '三目运算符结合性与求值', filename: 'ternary_op.c',
    prompt: '下面嵌套三目运算符输出什么？',
    code: `#include <stdio.h>
int main() {
    int a = 5, b = 9, c = 7;
    int m = (a > b) ? a : (b > c ? b : c);
    printf("%d", m);
    return 0;
}`,
    options: ['9', '7', '5', '1'],
    answer: 0, answerText: '9',
    hint: '求 a、b、c 三个数的最大值。',
    steps: [
      '<code>a > b</code>（5 > 9）为假，进入冒号右侧 <code>b > c ? b : c</code>，<code>9 > 7</code> 返回 <code>9</code>。'
    ],
    pitfall: '三目运算符适合简短赋值，嵌套超过两层就老老实实写 if-else，可读性更重要。'
  },
  {
    id: 'sm_29', cat: 'sort_multifile', type: 'output', diff: '基础',
    sub: 'continue 跳过当前轮与 break 跳出循环', filename: 'loop_ctrl.c',
    prompt: '下面循环里有 continue 和 break，最终 sum 是多少？',
    code: `#include <stdio.h>
int main() {
    int sum = 0;
    for (int i = 1; i <= 6; i++) {
        if (i % 2 == 0) continue;
        if (i == 5) break;
        sum += i;
    }
    printf("%d", sum);
    return 0;
}`,
    options: ['4', '9', '15', '1'],
    answer: 0, answerText: '4',
    hint: '偶数跳过，i==5 直接终止循环，只有 1 和 3 进了 sum。',
    steps: [
      '<code>i=1</code>：<code>sum=1</code>；<code>i=2</code>：continue；<code>i=3</code>：<code>sum=4</code>；<code>i=4</code>：continue；<code>i=5</code>：break。',
      '最终输出 <code>4</code>。'
    ],
    pitfall: '在 while 循环里用 continue 要小心别把 i++ 跳过去了，否则立刻变死循环！'
  },
  {
    id: 'sm_30', cat: 'sort_multifile', type: 'output', diff: '提高',
    sub: '多文件编译的四个阶段顺序', filename: 'build_stages.txt',
    prompt: '在 Visual Studio 点击“生成解决方案”时，源代码变成 .exe 经历的正确顺序是？',
    code: `// main.cpp -> ??? -> main.exe`,
    options: ['预处理 -> 编译 -> 汇编 -> 链接', '编译 -> 预处理 -> 链接 -> 汇编', '链接 -> 预处理 -> 编译 -> 汇编', '预处理 -> 链接 -> 编译 -> 汇编'],
    answer: 0, answerText: '预处理 -> 编译 -> 汇编 -> 链接',
    hint: '先展开 #include/#define（预处理），再语法检查生成汇编/目标文件 .obj，最后把多个 .obj 拼成 .exe（链接）。',
    steps: [
      '<strong>预处理</strong>：处理 <code>#include</code>、<code>#define</code>、<code>#ifdef</code>。',
      '<strong>编译 + 汇编</strong>：每个 <code>.cpp</code> 独立检查语法并生成 <code>.obj</code>（此阶段报 <code>Cxxxx</code> 错误）。',
      '<strong>链接</strong>：把所有 <code>.obj</code> 和库拼成 <code>.exe</code>（此阶段报 <code>LNKxxxx</code> 错误）。'
    ],
    pitfall: '搞懂这个顺序，你在 VS 看到 C 开头错误就知道查单文件语法，看到 LNK 开头就知道查多文件符号匹配！'
  },
  {
    id: 'sm_31', cat: 'sort_multifile', type: 'output', diff: '基础',
    sub: '整型字面量前缀 0 表示八进制！', filename: 'octal_trap.c',
    prompt: '写日期或编号时不小心在数字前面加了 0，输出是多少？',
    code: `#include <stdio.h>
int main() {
    int a = 012;
    int b = 0x10;
    printf("%d %d", a, b);
    return 0;
}`,
    options: ['10 16', '12 10', '12 16', '10 10'],
    answer: 0, answerText: '10 16',
    hint: '0 开头是八进制（1×8 + 2 = 10），0x 开头是十六进制（1×16 = 16）。',
    steps: [
      '<code>012</code> 是八进制，转十进制为 <code>10</code>；<code>0x10</code> 是十六进制，转十进制为 <code>16</code>。'
    ],
    pitfall: '千万不要为了对齐代码而在整数前面补 0（比如 08 还会直接编译报错，因为八进制没有 8）！'
  },
  {
    id: 'sm_32', cat: 'sort_multifile', type: 'output', diff: '基础',
    sub: '整数取模 % 的符号规则（向零截断）', filename: 'mod_neg.c',
    prompt: 'C/C++ 中负数做整除和取模结果是什么？',
    code: `#include <stdio.h>
int main() {
    printf("%d %d", -7 / 3, -7 % 3);
    return 0;
}`,
    options: ['-2 -1', '-3 2', '-2 1', '-3 -1'],
    answer: 0, answerText: '-2 -1',
    hint: 'C/C++ 整数除法向零截断（-2.33 -> -2），余数符号和被除数（左边）一致！',
    steps: [
      '<code>-7 / 3 = -2</code>，余数满足 <code>(-2) * 3 + (-1) = -7</code>，所以 <code>-7 % 3 = -1</code>。'
    ],
    pitfall: '写循环数组下标防负数取模，记住套公式 ((x % n) + n) % n，和 Python 的 % 不一样！'
  },
  {
    id: 'sm_33', cat: 'sort_multifile', type: 'output', diff: '提高',
    sub: 'do-while 至少执行一次循环体', filename: 'do_while.c',
    prompt: '初始条件本来就不满足，下面 do-while 输出什么？',
    code: `#include <stdio.h>
int main() {
    int n = 10, cnt = 0;
    do {
        cnt++;
        n += 5;
    } while (n < 10);
    printf("%d %d", cnt, n);
    return 0;
}`,
    options: ['1 15', '0 10', '死循环', '1 10'],
    answer: 0, answerText: '1 15',
    hint: 'do-while 先执行一次循环体，最后才判断条件。',
    steps: [
      '先跑一次循环体：<code>cnt = 1</code>，<code>n = 15</code>；再判断 <code>15 < 10</code> 为假结束。'
    ],
    pitfall: 'do-while 结尾的 while(...); 后面必须有分号，而且写“统计整数有几位（含输入 0）”用 do-while 特别顺手！'
  },
  {
    id: 'sm_34', cat: 'sort_multifile', type: 'output', diff: '基础',
    sub: '辗转相除法（欧几里得）求最大公约数', filename: 'gcd_trace.c',
    prompt: '追踪下面 gcd 函数求 gcd(48, 18)，输出是多少？',
    code: `#include <stdio.h>
int gcd(int a, int b) {
    while (b != 0) {
        int r = a % b;
        a = b;
        b = r;
    }
    return a;
}
int main() {
    printf("%d", gcd(48, 18));
    return 0;
}`,
    options: ['6', '9', '12', '3'],
    answer: 0, answerText: '6',
    hint: '(48, 18) -> (18, 12) -> (12, 6) -> (6, 0)。',
    steps: [
      '<code>48 % 18 = 12</code> -> <code>18 % 12 = 6</code> -> <code>12 % 6 = 0</code>，返回 <code>a = 6</code>。'
    ],
    pitfall: '最小公倍数 lcm(a, b) 建议写成 a / gcd(a, b) * b（先除后乘防溢出）！'
  },
  {
    id: 'sm_35', cat: 'sort_multifile', type: 'output', diff: '提高',
    sub: '内联函数 inline 放头文件的合规性', filename: 'inline_h.cpp',
    prompt: '为什么把短函数加上 inline 后，放进 .h 头文件被 5 个 .cpp 包含也不会报 LNK2005？',
    code: `// math_inline.h
#pragma once
inline int cube(int x) { return x * x * x; }`,
    options: ['inline 允许多个翻译单元中出现完全相同的定义，链接器会自动合并去重', 'inline 会把函数自动改成 static 私有函数', 'inline 强制编译器把所有函数变成宏', 'inline 只能在 main.cpp 里用'],
    answer: 0, answerText: 'inline 允许跨编译单元重复定义并由链接器合并去重',
    hint: '现代 C++ 中 inline 最重要的语义其实是“放宽单一定义规则（ODR），允许安全写在头文件里”。',
    steps: [
      '加上 <code>inline</code> 后，即使 5 个 <code>.obj</code> 里都出现了 <code>cube</code>，链接器也知道它们是同一个函数并自动合并，不报 <code>LNK2005</code>。',
      '注意：写在 <code>class</code> 大括号内部的成员函数默认自带 <code>inline</code> 属性。'
    ],
    pitfall: '大函数仍然建议把声明放 .h、实现放 .cpp，避免改一行实现导致整个项目全部重新编译。'
  }
];
