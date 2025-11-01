#!/bin/bash
# 合併 Gas Coins 腳本

echo "正在合併 gas coins..."

# 使用最大的 coin 作為主 coin（1.00 SUI）
PRIMARY_COIN="0xf89092da13dee6b14b75eb83ef97b4f3ee2a4749c13c7c3ce2502e1ab3ea0729"

# 合併第一個 coin (0.99 SUI)
echo "合併第一個 coin..."
sui client merge-coin \
  --primary-coin "$PRIMARY_COIN" \
  --coin-to-merge "0x98682b43a3bedec2e91f452a12e1cb9be7f1fa7f135f68666507552ea4830139" \
  --gas-budget 10000000

# 等待交易完成
sleep 2

# 合併第二個 coin (0.99 SUI)
echo "合併第二個 coin..."
sui client merge-coin \
  --primary-coin "$PRIMARY_COIN" \
  --coin-to-merge "0xc8d3d40daeacac1939e8d0adaf59537ba85fd8c4c3e45323f547a4f017dfd3de" \
  --gas-budget 10000000

echo "合併完成！現在可以使用更大的 gas budget 發布合約了。"
echo "執行：sui client publish --gas-budget 100000000"

