package com.pms.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;



@Repository
public interface QueryProductOfferingQualificationRepository {
	
	/**MenuItemsDetails  getResponseDataById(Long id);
	
	List<MenuItemsDetails> findAll();
	
	@Transactional(rollbackFor = Exception.class)
	@Modifying
	@Query(value="update query_product_offering_qualification_details cos set cos.STATE=?,cos.UPDATE_DATE=? where cos.ID=?",nativeQuery = true)
	Integer updateStatus(String STATE,String UPDATE_DATE,Long ID);
	
	@Transactional(rollbackFor = Exception.class)
	@Modifying
	@Query(value="update query_product_offering_qualification_details cos set cos.RESP_DATA=?,cos.STATE=? where cos.ID=?",nativeQuery = true)
	Integer updateRespData(String RESP_DATA,String STATE,Long ID);
	
	MenuItemsDetails getById(Long id);

	void deleteById(Long id);
**/
	
}
