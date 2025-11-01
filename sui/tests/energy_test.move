#[test_only]
module green_energy::energy_tests;

use sui::test_scenario::{Self, Scenario};
use sui::coin::{Self, TreasuryCap};
use std::option;
use std::string;
use sui::coin_registry;
use sui::transfer;
use sui::object;
use green_energy::energy::{Self, ENERGY, AdminCap};

#[test]
fun test_register_meter() {
    let mut scenario = test_scenario::begin(@0x1);
    let admin = scenario.ctx();

    // 註冊電表
    energy::register_meter(
        b"METER-0001",
        b"location_hash_123",
        100, // 100 kWh/day allowed
        admin,
    );

    test_scenario::end(scenario);
}

#[test]
fun test_mint_credit() {
    let mut scenario = test_scenario::begin(@0x1);
    {
        let admin = test_scenario::ctx(&mut scenario);

        // 在測試中，我們無法創建真正的 OTW (One-Time Witness)
        // 因為 OTW 必須是模塊名稱的倒序，並且只能在 init 函數中自動創建
        // 所以我們使用 coin::create_currency 來創建貨幣（這個函數已被棄用，但在測試中仍可使用）
        // 或者我們簡化測試，只測試鑄造邏輯，假設貨幣已經存在
        
        // 簡化方案：使用 coin::create_currency（雖然已棄用，但在測試中可用）
        let symbol = string::utf8(b"ENERGY");
        let name = string::utf8(b"Energy Credit");
        let description = string::utf8(b"Test");
        let icon_url = option::none();
        
        // 使用 coin::create_currency 創建貨幣（已棄用，但在測試中可用）
        // 這個函數不需要 OTW，直接返回 treasury_cap 和 metadata
        let metadata_obj = coin_registry::create_registered_currency_metadata(
            symbol,
            name,
            description,
            icon_url,
            3, // decimals
        );
        
        let (treasury_cap, metadata) = coin::create_currency<ENERGY>(
            metadata_obj,
            admin,
        );
        
        // coin::create_currency 已經完成所有設置，不需要 finalize
        // 直接轉移對象
        transfer::public_transfer(metadata, @0x1);
        transfer::public_transfer(treasury_cap, @0x1);

        // 使用測試輔助函數創建 AdminCap
        let admin_cap = energy::create_admin_cap(admin);
        transfer::public_transfer(admin_cap, @0x1);
    };
    
    // 在第二個交易中進行鑄造
    test_scenario::next_tx(&mut scenario, @0x1);
    {
        // 先從 scenario 取出對象
        let admin_cap = test_scenario::take_from_address<AdminCap>(&mut scenario, @0x1);
        let mut treasury_cap = test_scenario::take_from_address<TreasuryCap<ENERGY>>(&mut scenario, @0x1);
        
        // 然後獲取 ctx
        let admin = test_scenario::ctx(&mut scenario);

        // 鑄造 10 kWh
        energy::mint_energy_credit(
            &admin_cap,
            &mut treasury_cap,
            b"METER-0001",
            10,
            b"proof_hash_123",
            object::id_from_address(@0x0),
            admin,
        );
        
        // 返還對象到地址（test_scenario::return_to_address 的參數順序是 (address, object)）
        test_scenario::return_to_address(@0x1, admin_cap);
        test_scenario::return_to_address(@0x1, treasury_cap);
    };

    test_scenario::end(scenario);
}
