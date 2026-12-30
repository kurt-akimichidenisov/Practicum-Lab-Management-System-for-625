package com.lab.management.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.lab.management.entity.FixedAsset;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.time.LocalDate;

public interface FixedAssetMapper extends BaseMapper<FixedAsset> {

    @Select("SELECT COUNT(*) FROM fixed_asset"
            + " WHERE TIMESTAMPDIFF(YEAR, purchase_date, #{today}) >="
            + " CASE WHEN useful_life_years IS NULL OR useful_life_years <= 0"
            + " THEN #{defaultUsefulLifeYears} ELSE useful_life_years END")
    long countDepreciationDue(@Param("today") LocalDate today,
                              @Param("defaultUsefulLifeYears") int defaultUsefulLifeYears);
}
