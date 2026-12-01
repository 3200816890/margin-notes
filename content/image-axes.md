---
title: 图像从 HWC 变成 CHW，为什么要交换轴？
date: 2026-12-01
kind: note
category: 技术总结
tags: 计算机视觉, NumPy, 图像预处理
summary: 用两个 RGB 像素比较 transpose 和 reshape，直接核对红色通道里的两个数字。
---

## 先把两个像素写在纸上

假设输入只有一行、两列。左边的像素是 RGB 三元组 (1, 2, 3)，右边是 (4, 5, 6)。按高度、宽度、通道存放，就是形状 (1, 2, 3) 的 HWC 数组。我想得到的第一个通道，是两个像素的红色值 1 和 4。

## 交换轴保留了什么

~~~python
import numpy as np

image = np.array([[[1, 2, 3], [4, 5, 6]]])
channels = image.transpose(2, 0, 1)
print(channels.shape)          # (3, 1, 2)
print(channels[0].tolist())    # [[1, 4]]
~~~

原来的第 2 号轴是颜色通道。把它移到最前面，随后保持高、宽的顺序，就能按通道取出对应像素。这里的轴编号从 0 开始。

## 形状相同也要检查内容

对同一个数组执行默认顺序的 `image.reshape(3, 1, 2)`，形状同样是 (3, 1, 2)，取出的第一组数却是 1 和 2。原有数值按原顺序被重新分组，两个数都来自左边的像素。

以后写预处理时，我会选一个知道数值的小样例，同时断言输出形状和一个通道的具体内容。这样即使尺寸检查通过，也有办法发现像素与通道的对应错误。

[阅读 NumPy 的 transpose 文档](https://numpy.org/doc/stable/reference/generated/numpy.transpose.html)

[阅读 NumPy 的 reshape 文档](https://numpy.org/doc/stable/reference/generated/numpy.reshape.html)
