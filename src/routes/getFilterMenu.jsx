export const getFilteredMenu = (menuList, userRole) => {
  return menuList
    .filter(item => item.roles.includes(userRole))
    .map(item => {
      if (item.sublink) {
        return {
          ...item,
          sublink: item.sublink.filter(sub => sub.roles.includes(userRole))
        };
      }
      return item;
    });
};